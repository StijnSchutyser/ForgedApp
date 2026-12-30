import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { personGradient } from '../design-system/gradient';
import { colors, radius, space, surfaces, touch, typography } from '../design-system/theme';
import { dayNumber, WEEKDAYS } from '../lib/weeks';
import { initials } from '../profile/format';
import type { Client } from '../pro/types';
import { longDate } from '../workouts/format';
import { clockText, dateOf, dayOf, minutesOf, placeDay, timesText, whoOf, type Placed } from './calendar';
import type { Appointment } from './types';

type Props = {
  /** One day, or the seven of a week. */
  days: number[];
  appointments: Appointment[];
  clients: Client[] | null;
  onOpen: (appointment: Appointment) => void;
  /** A tap on an empty hour. */
  onCreate: (day: number, minutes: number) => void;
  /** A tap on a day above a week. */
  onOpenDay: (day: number) => void;
};

/** Always shown; an earlier or later appointment makes it longer. */
const FIRST_HOUR = 7;
const LAST_HOUR = 21;

/** The hours of a day or a week from top to bottom, with the appointments at their time. */
export default function TimeGrid({ days, appointments, clients, onOpen, onCreate, onOpenDay }: Props) {
  const now = useNow();
  const today = dayNumber(now);
  const week = days.length > 1;
  const hourHeight = week ? WEEK_HOUR : DAY_HOUR;

  const shown = appointments.filter((a) => days.includes(dayOf(a)));
  const times = shown.map(minutesOf);
  const first = Math.min(FIRST_HOUR, ...times.map(({ start }) => Math.floor(start / 60)));
  const last = Math.max(LAST_HOUR, ...times.map(({ end }) => Math.ceil(end / 60)));
  const hours = Array.from({ length: last - first }, (_, i) => first + i);
  const topOf = (minutes: number) => ((minutes - first * 60) / 60) * hourHeight;

  const nowTop = topOf(now.getHours() * 60 + now.getMinutes());
  const nowShown = nowTop >= 0 && nowTop <= hours.length * hourHeight;

  return (
    <View style={styles.card}>
      {week && (
        <View style={styles.heads}>
          <View style={styles.weekHours} />
          {days.map((day, i) => (
            <Pressable
              key={day}
              accessibilityRole="button"
              accessibilityLabel={[longDate(dateOf(day)), day === today && 'vandaag'].filter(Boolean).join(', ')}
              accessibilityHint="Opent deze dag"
              onPress={() => onOpenDay(day)}
              style={({ pressed }) => [styles.head, pressed && styles.pressed]}
            >
              <Text style={styles.headName} maxFontSizeMultiplier={1.2}>
                {WEEKDAYS[i]}
              </Text>
              <View style={[styles.headDay, day === today && styles.headToday]}>
                <Text style={styles.headNumber} maxFontSizeMultiplier={1.2}>
                  {dateOf(day).getDate()}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}
      <View style={styles.grid}>
        <View style={week ? styles.weekHours : styles.hourColumn} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {hours.map((hour) => (
            <Text key={hour} style={[styles.hour, { height: hourHeight }]} maxFontSizeMultiplier={1.2}>
              {week ? hour : clockText(hour * 60)}
            </Text>
          ))}
        </View>
        {days.map((day) => (
          <View key={day} style={[styles.day, week && styles.weekDay]}>
            {/* The plus button does the same, so a screen reader doesn't have to pass all the empty hours. */}
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
              {hours.map((hour) => (
                <Pressable
                  key={hour}
                  tabIndex={-1}
                  onPress={() => onCreate(day, hour * 60)}
                  style={({ pressed }) => [styles.slot, { height: hourHeight }, pressed && styles.pressed]}
                />
              ))}
            </View>
            {placeDay(shown.filter((a) => dayOf(a) === day), (MIN_BLOCK / hourHeight) * 60).map((placed) => (
              <Block
                key={placed.appointment.id}
                placed={placed}
                top={topOf(placed.start)}
                height={Math.max(((placed.end - placed.start) / 60) * hourHeight, MIN_BLOCK)}
                clients={clients}
                small={week}
                day={week ? day : undefined}
                onPress={() => onOpen(placed.appointment)}
              />
            ))}
            {day === today && nowShown && (
              <View style={[styles.now, { top: nowTop }]} pointerEvents="none">
                <View style={styles.nowDot} />
                <View style={styles.nowLine} />
              </View>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

type BlockProps = {
  placed: Placed;
  top: number;
  height: number;
  clients: Client[] | null;
  small: boolean;
  /** Said by screen readers, when there are more days on screen. */
  day?: number;
  onPress: () => void;
};

function Block({ placed, top, height, clients, small, day, onPress }: BlockProps) {
  const { appointment, column, columns } = placed;
  const { name, short } = whoOf(appointment, clients);
  const line = small ? typography.caption.lineHeight : typography.labelLg.lineHeight;
  // The name on its own, or with the time below it when there is room.
  const roomy = !small && height >= line + typography.caption.lineHeight + space[1] * 2;
  const lines = Math.max(1, Math.floor((height - space[1]) / line));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[name, day !== undefined && longDate(dateOf(day)), timesText(appointment), appointment.note]
        .filter(Boolean)
        .join(', ')}
      accessibilityHint="Opent de afspraak"
      onPress={onPress}
      style={({ pressed }) => [
        styles.block,
        small ? styles.blockSmall : !roomy && styles.blockLine,
        appointment.client_id && personGradient(appointment.client_id),
        { top, height: height - GAP, left: `${(column / columns) * 100}%`, right: `${100 - ((column + 1) / columns) * 100}%` },
        pressed && styles.blockPressed,
      ]}
    >
      <Text
        style={small ? styles.nameSmall : styles.name}
        // Only between words: a first name that is too long is cut, not broken in two.
        numberOfLines={small && short.includes(' ') ? lines : 1}
        ellipsizeMode={small ? 'clip' : 'tail'}
        maxFontSizeMultiplier={1.2}
      >
        {!small ? name : columns > 1 ? initials(name) : short}
      </Text>
      {!small && (
        <Text style={styles.time} numberOfLines={1} maxFontSizeMultiplier={1.2}>
          {timesText(appointment)}
        </Text>
      )}
      {roomy && !!appointment.note && height >= NOTE_FROM && (
        <Text style={styles.time} numberOfLines={1} maxFontSizeMultiplier={1.2}>
          {appointment.note}
        </Text>
      )}
    </Pressable>
  );
}

/** The time now, every half minute. */
function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

const DAY_HOUR = 72;
const WEEK_HOUR = 56;
/** A quarter of an hour still has room for a name. */
const MIN_BLOCK = 24;
/** From this height the note fits too. */
const NOTE_FROM = 68;
/** Between two appointments after each other. */
const GAP = 2;
const NOW_DOT = 8;

const styles = StyleSheet.create({
  card: { ...surfaces.card, paddingVertical: space[3], paddingRight: space[2], overflow: 'hidden' },
  heads: { flexDirection: 'row', paddingBottom: space[2] },
  head: { flex: 1, minHeight: touch.android, alignItems: 'center', gap: space[1], borderRadius: radius.sm },
  headName: { ...typography.caption, color: colors.textMuted },
  headDay: {
    minWidth: space[8] - space[1],
    paddingVertical: space[1] / 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  headToday: { borderColor: colors.brandPrimary },
  headNumber: { ...typography.labelLg, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  grid: { flexDirection: 'row' },
  hourColumn: { width: space[12] - space[1] },
  weekHours: { width: space[6] + space[1] },
  hour: { ...typography.caption, fontVariant: ['tabular-nums'], textAlign: 'right', paddingRight: space[2], color: colors.textMuted },
  day: { flex: 1 },
  weekDay: { borderLeftWidth: StyleSheet.hairlineWidth, borderColor: colors.borderDivider },
  slot: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.borderDivider },
  pressed: { backgroundColor: colors.surfaceRaised },
  block: {
    position: 'absolute',
    marginRight: GAP,
    paddingHorizontal: space[3],
    paddingVertical: space[1],
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.edgeLight,
    // Solid below the colours, so the lines of the hours don't run through the text.
    backgroundColor: colors.surfaceFloat,
    overflow: 'hidden',
  },
  blockLine: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingVertical: 0 },
  blockSmall: { paddingHorizontal: 1, paddingVertical: space[1] / 2, borderRadius: radius.xs },
  blockPressed: { opacity: 0.7 },
  name: { ...typography.labelLg, flexShrink: 1, color: colors.textPrimary },
  nameSmall: { ...typography.caption, color: colors.textPrimary },
  time: { ...typography.caption, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  now: { position: 'absolute', left: -NOW_DOT / 2, right: 0, height: 0, flexDirection: 'row', alignItems: 'center' },
  nowDot: { width: NOW_DOT, height: NOW_DOT, borderRadius: radius.pill, backgroundColor: colors.brandPrimary },
  nowLine: { flex: 1, height: 1, backgroundColor: colors.brandPrimary },
});
