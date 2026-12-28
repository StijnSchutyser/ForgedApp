import { Check, ChevronRight, CircleCheck, Clock, Flag, Flame, type LucideIcon } from 'lucide-react-native';
import { useId } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import IconTile from '../components/IconTile';
import { stepColor } from '../design-system/gradient';
import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, surfaces, typography } from '../design-system/theme';
import { weekLine, type WeekStatus } from '../workouts/weeklyGoal';

/** Monday first, as in Belgium and the Netherlands. */
const DAYS = [
  { short: 'M', long: 'maandag' },
  { short: 'D', long: 'dinsdag' },
  { short: 'W', long: 'woensdag' },
  { short: 'D', long: 'donderdag' },
  { short: 'V', long: 'vrijdag' },
  { short: 'Z', long: 'zaterdag' },
  { short: 'Z', long: 'zondag' },
];

type Props = {
  /** Seven values, Monday to Sunday: did the user train that day? */
  trainedDays: boolean[];
  /** Days a week the user wants to train; null when not set. */
  goal: number | null;
  /** How the week is going against the goal; null without a goal or while loading. */
  status: WeekStatus | null;
  onSetGoal: () => void;
  /** Weeks in a row with at least one workout. */
  streakWeeks: number;
  today?: Date;
};

/**
 * This week at a glance: your weekly goal, which days you trained, and your streak in weeks.
 * Day markers never rely on colour alone: trained = pink to amber with a check,
 * today = amber ring and a brighter letter.
 */
export default function WeekCard({ trainedDays, goal, status, onSetGoal, streakWeeks, today = new Date() }: Props) {
  const todayIndex = (today.getDay() + 6) % 7;
  const trainedCount = trainedDays.filter(Boolean).length;
  const counter = `${trainedCount} van ${goal ?? 7} ${goal === 1 ? 'dag' : 'dagen'}`;
  // The streak counts weeks with at least one workout; this week still needs its first.
  const streakAtStake = streakWeeks > 0 && trainedCount === 0;

  // Each trained day is a step warmer, up to amber for the weekly goal.
  const steps = Math.max(goal ?? 0, trainedCount);
  const colorOf = (day: number) => stepColor(trainedDays.slice(0, day).filter(Boolean).length, steps);

  return (
    <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            Deze week
          </Text>
          <Text style={styles.counter}>{counter}</Text>
        </View>

        <View style={styles.days}>
          {DAYS.map((day, i) => {
            const trained = trainedDays[i];
            const isToday = i === todayIndex;
            const status = trained ? 'getraind' : 'niet getraind';
            return (
              <View
                key={day.long}
                style={styles.day}
                accessible
                accessibilityLabel={`${isToday ? 'Vandaag, ' : ''}${day.long}, ${status}`}
              >
                {/* Days in a row are joined, like links in a chain. */}
                {trained && trainedDays[i + 1] && <DayLink from={colorOf(i)} to={colorOf(i + 1)} />}
                <View style={[styles.dot, trained && { backgroundColor: colorOf(i) }, isToday && !trained && styles.dotToday]}>
                  {trained && <Icon icon={Check} size={icon.sizeSmall} color={colors.onBrand} />}
                </View>
                <Text style={[styles.dayLabel, isToday && styles.dayLabelToday]}>{day.short}</Text>
              </View>
            );
          })}
        </View>

        {status && (
          <View style={styles.goalRow}>
            <Icon icon={STATUS_ICON[status.kind].icon} size={icon.sizeInline} color={STATUS_ICON[status.kind].color} />
            <Text style={styles.goalText}>{weekLine(status)}</Text>
          </View>
        )}
        {!goal && (
          <Pressable
            accessibilityRole="button"
            onPress={onSetGoal}
            hitSlop={space[3]}
            style={({ pressed }) => [styles.goalRow, pressed && styles.pressed]}
          >
            <Icon icon={Flag} size={icon.sizeInline} color={colors.textPrimary} />
            <Text style={styles.setGoal}>Stel je weekdoel in</Text>
            <Icon icon={ChevronRight} size={icon.sizeInline} color={colors.textMuted} />
          </Pressable>
        )}

      <View
        style={styles.streak}
        accessible
        accessibilityLabel={`Streak: ${streakWeeks} ${streakWeeks === 1 ? 'week' : 'weken'} op rij${streakAtStake ? `. ${STREAK_HINT}` : ''}`}
      >
        <IconTile icon={Flame} tone={streakWeeks > 0 ? 'ember' : 'neutral'} />
        <View style={styles.streakTexts}>
          <Text style={styles.streakText}>{streakWeeks === 1 ? 'Week op rij' : 'Weken op rij'}</Text>
          {streakAtStake && <Text style={styles.streakHint}>{STREAK_HINT}</Text>}
        </View>
        <Text style={styles.streakNumber} maxFontSizeMultiplier={1.3}>
          {streakWeeks}
        </Text>
      </View>
    </View>
  );
}

const STREAK_HINT = 'Train deze week om je streak te houden.';

/** The text next to it always says the same, so the colour is only an extra. */
const STATUS_ICON: Record<WeekStatus['kind'], { icon: LucideIcon; color: string }> = {
  onTrack: { icon: Flag, color: colors.textPrimary },
  atRisk: { icon: Clock, color: colors.warning },
  starting: { icon: Flag, color: colors.textPrimary },
  missed: { icon: Flag, color: colors.textMuted },
  reached: { icon: CircleCheck, color: colors.brandPrimary },
};

/** The neck between two trained days; it stretches to whatever space the row leaves. */
function DayLink({ from, to }: { from: string; to: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View style={styles.dayLink} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 20 20" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <Stop offset={0} stopColor={from} />
            <Stop offset={1} stopColor={to} />
          </LinearGradient>
        </Defs>
        <Path d="M0 0 C5 3 6 6 10 6 C14 6 15 3 20 0 V20 C15 17 14 14 10 14 C6 14 5 17 0 20 Z" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** Day circles: big enough to read and tap later (36pt inside a 44pt column). */
const DOT = space[8] + space[1];
/** The link starts inside the circles, where it is still lower than the circle itself. */
const LINK_INSET = space[2];
const LINK = space[6] + space[1];

const styles = StyleSheet.create({
  card: { ...surfaces.card, padding: space[4] + space[1], gap: space[4] },
  header: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  title: { ...typography.title, flex: 1, color: colors.textPrimary },
  counter: { ...typography.label, fontVariant: ['tabular-nums'], color: colors.textMuted },
  days: { flexDirection: 'row', marginHorizontal: -space[1] },
  day: { flex: 1, alignItems: 'center', gap: space[2] },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // From the middle of this day to the middle of the next, minus the part inside the circles.
  dayLink: {
    position: 'absolute',
    top: (DOT - LINK) / 2,
    height: LINK,
    left: '50%',
    right: '-50%',
    marginHorizontal: DOT / 2 - LINK_INSET,
  },
  dotToday: { borderWidth: 1, borderColor: colors.brandPrimary },
  dayLabel: { ...typography.caption, color: colors.textMuted },
  dayLabelToday: { color: colors.textPrimary },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  goalText: { ...typography.body, flex: 1, color: colors.textPrimary },
  setGoal: { ...typography.body, flex: 1, color: colors.textPrimary },
  pressed: { opacity: 0.5 },
  streakTexts: { flex: 1 },
  streakHint: { ...typography.caption, color: colors.textMuted },
  streak: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingTop: space[4], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderDivider },
  streakNumber: { ...typography.display, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  streakText: { ...typography.headline, color: colors.textPrimary },
});
