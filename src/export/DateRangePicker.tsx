import * as Haptics from 'expo-haptics';
import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, radius, space, surfaces, touch, typography } from '../design-system/theme';
import { dayText, type DayRange } from './period';
import { dayNumber, fromIsoDay, isoDay } from '../lib/weeks';
import { longDate, monthText } from '../workouts/format';

const ios = Platform.OS === 'ios';
const WEEKDAYS = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];

type Props = {
  range: DayRange | null;
  onChange: (range: DayRange) => void;
  /** The first and last day that can be chosen, as day numbers. */
  min: number;
  max: number;
};

/**
 * A calendar to choose a first and a last day in. No system has one picker for both on iOS, Android and the web,
 * so this one is our own. The first tap is the start, the second the end; a tap after that starts over.
 */
export default function DateRangePicker({ range, onChange, min, max }: Props) {
  const [month, setMonth] = useState(() => monthOf(range?.to ?? max));
  const first = dayNumber(new Date(month.getFullYear(), month.getMonth(), 1));
  const last = dayNumber(new Date(month.getFullYear(), month.getMonth() + 1, 0));

  function choose(day: number) {
    if (ios) Haptics.selectionAsync();
    if (!range || range.to !== null) onChange({ from: day, to: null });
    else onChange({ from: Math.min(range.from, day), to: Math.max(range.from, day) });
  }

  const move = (by: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1));

  return (
    <View style={styles.card}>
      <View style={styles.ends}>
        <End label="Van" day={range?.from} active={!range} />
        <End label="Tot en met" day={range?.to ?? undefined} active={!!range && range.to === null} />
      </View>

      <View style={styles.bar}>
        <MonthButton icon={ChevronLeft} label="Vorige maand" onPress={() => move(-1)} disabled={first <= min} />
        <Text style={styles.month} accessibilityRole="header" accessibilityLiveRegion="polite">
          {monthText(month)}
        </Text>
        <MonthButton icon={ChevronRight} label="Volgende maand" onPress={() => move(1)} disabled={last >= max} />
      </View>

      <View>
        <View style={styles.week} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {WEEKDAYS.map((name) => (
            <Text key={name} style={styles.weekday}>
              {name}
            </Text>
          ))}
        </View>
        {weeksOf(first, last).map((week, i) => (
          <View key={i} style={styles.week}>
            {week.map((day, j) =>
              day === null ? (
                <View key={j} style={styles.cell} />
              ) : (
                <Day key={j} day={day} range={range} disabled={day < min || day > max} onPress={() => choose(day)} />
              ),
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

function End({ label, day, active }: { label: string; day?: number; active: boolean }) {
  return (
    <View style={[styles.end, active && styles.endActive]} accessible>
      <Text style={styles.endLabel}>{label}</Text>
      <Text style={[styles.endDay, day === undefined && styles.endEmpty]}>{day === undefined ? 'Kies een dag' : dayText(day)}</Text>
    </View>
  );
}

function MonthButton({ icon, label, onPress, disabled }: { icon: LucideIcon; label: string; onPress: () => void; disabled: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.monthButton, pressed && styles.pressed]}
    >
      <Icon icon={icon} color={disabled ? colors.disabledContent : colors.textPrimary} />
    </Pressable>
  );
}

function Day({ day, range, disabled, onPress }: { day: number; range: DayRange | null; disabled: boolean; onPress: () => void }) {
  const date = fromIsoDay(isoDay(day));
  const isFrom = day === range?.from;
  const isTo = day === range?.to;
  const between = !!range && range.to !== null && day >= range.from && day <= range.to;
  const role = [isFrom && 'begin', isTo && 'einde', between && !isFrom && !isTo && 'in de periode'].filter(Boolean);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[`${longDate(date)} ${date.getFullYear()}`, ...role].join(', ')}
      accessibilityState={{ disabled, selected: isFrom || isTo || between }}
      onPress={onPress}
      disabled={disabled}
      style={styles.cell}
    >
      {/* The band between both days stops halfway the first and the last one. */}
      {between && <View style={[styles.band, isFrom && styles.bandFrom, isTo && styles.bandTo]} />}
      <View style={[styles.day, (isFrom || isTo) && styles.dayChosen]}>
        <Text style={[styles.dayText, disabled && styles.dayDisabled, (isFrom || isTo) && styles.dayTextChosen]}>{date.getDate()}</Text>
      </View>
    </Pressable>
  );
}

function monthOf(day: number) {
  const date = fromIsoDay(isoDay(day));
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** The days of a month in weeks from Monday to Sunday, with null outside the month. Always six weeks, so nothing moves in another month. */
function weeksOf(first: number, last: number) {
  // Day 0 was a Thursday.
  const monday = first - ((first + 3) % 7);
  return Array.from({ length: 6 }, (_, week) =>
    WEEKDAYS.map((_, i) => {
      const day = monday + week * 7 + i;
      return day < first || day > last ? null : day;
    }),
  );
}

const CELL = ios ? touch.ios : touch.android;
/** The circle of a day: a little room between two weeks. */
const CIRCLE = CELL - space[1];

const styles = StyleSheet.create({
  card: { ...surfaces.card, padding: space[4], gap: space[3] },
  ends: { flexDirection: 'row', gap: space[3] },
  end: {
    flex: 1,
    gap: space[1],
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderDivider,
  },
  endActive: { borderColor: colors.brandPrimary },
  endLabel: { ...typography.label, color: colors.textMuted },
  endDay: { ...typography.body, color: colors.textPrimary, fontVariant: ['tabular-nums'] },
  endEmpty: { color: colors.textMuted },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  month: { ...typography.headline, color: colors.textPrimary },
  monthButton: { width: CELL, height: CELL, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  pressed: { backgroundColor: colors.surfaceRaised },
  week: { flexDirection: 'row' },
  weekday: { ...typography.label, flex: 1, textAlign: 'center', color: colors.textMuted, paddingBottom: space[1] },
  cell: { flex: 1, height: CELL, alignItems: 'center', justifyContent: 'center' },
  band: { position: 'absolute', left: 0, right: 0, height: CIRCLE, backgroundColor: colors.surfaceRaised },
  bandFrom: { left: '50%' },
  bandTo: { right: '50%' },
  day: { width: CIRCLE, height: CIRCLE, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  dayChosen: { backgroundColor: colors.brandPrimary },
  dayText: { ...typography.body, color: colors.textPrimary, fontVariant: ['tabular-nums'] },
  dayDisabled: { color: colors.disabledContent },
  dayTextChosen: { color: colors.onBrand },
});
