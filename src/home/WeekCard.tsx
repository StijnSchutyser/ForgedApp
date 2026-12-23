import { CalendarCheck, Check, ChevronRight, CircleCheck, Clock, Dumbbell, Flame, Target, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, typography } from '../design-system/theme';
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

/** A workout planned this week. Later this comes from the schedule the user makes or follows. */
export type PlannedWorkout = {
  /** 0 = Monday … 6 = Sunday. */
  day: number;
  name: string;
};

type Props = {
  /** Seven values, Monday to Sunday: did the user train that day? */
  trainedDays: boolean[];
  planned: PlannedWorkout[];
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
 * This week at a glance: your weekly goal, planned workouts, which days you trained, and
 * your streak in weeks.
 * Day markers never rely on colour alone: trained = amber with a check, planned = dumbbell,
 * today = amber ring and a brighter letter.
 */
export default function WeekCard({ trainedDays, planned, goal, status, onSetGoal, streakWeeks, today = new Date() }: Props) {
  const todayIndex = (today.getDay() + 6) % 7;
  const plannedDays = new Set(planned.map((p) => p.day));
  const trainedCount = trainedDays.filter(Boolean).length;
  const doneOfPlanned = planned.filter((p) => trainedDays[p.day]).length;
  const counter = goal
    ? `${trainedCount} van ${goal} ${goal === 1 ? 'dag' : 'dagen'}`
    : planned.length > 0
      ? `${doneOfPlanned} van ${planned.length} gedaan`
      : `${trainedCount} van 7 dagen`;
  // The streak counts weeks with at least one workout; this week still needs its first.
  const streakAtStake = streakWeeks > 0 && trainedCount === 0;
  const upcoming = [...planned].sort((a, b) => a.day - b.day);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Icon icon={CalendarCheck} size={icon.sizeInline} color={colors.textPrimary} />
        <Text style={styles.title} accessibilityRole="header">
          Deze week
        </Text>
        <Text style={styles.counter}>{counter}</Text>
      </View>

      <View style={styles.days}>
        {DAYS.map((day, i) => {
          const trained = trainedDays[i];
          const isPlanned = plannedDays.has(i);
          const isToday = i === todayIndex;
          const status = trained ? 'getraind' : isPlanned ? 'workout gepland' : 'niets gepland';
          return (
            <View
              key={day.long}
              style={styles.day}
              accessible
              accessibilityLabel={`${isToday ? 'Vandaag, ' : ''}${day.long}, ${status}`}
            >
              <View style={[styles.dot, trained && styles.dotTrained, isToday && !trained && styles.dotToday]}>
                {trained ? (
                  <Icon icon={Check} size={icon.sizeSmall} color={colors.onBrand} />
                ) : (
                  isPlanned && <Icon icon={Dumbbell} size={icon.sizeSmall} color={colors.textPrimary} />
                )}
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
          <Icon icon={Target} size={icon.sizeInline} color={colors.textPrimary} />
          <Text style={styles.setGoal}>Stel je weekdoel in</Text>
          <Icon icon={ChevronRight} size={icon.sizeInline} color={colors.textMuted} />
        </Pressable>
      )}

      <View style={styles.divider} />

      {upcoming.length > 0 ? (
        <View style={styles.list}>
          {upcoming.map((workout) => {
            const done = trainedDays[workout.day];
            return (
              <View
                key={`${workout.day}-${workout.name}`}
                style={styles.listRow}
                accessible
                accessibilityLabel={`${DAYS[workout.day].long}: ${workout.name}${done ? ', gedaan' : ''}`}
              >
                <Text style={[styles.listDay, workout.day === todayIndex && styles.listDayToday]}>
                  {workout.day === todayIndex ? 'Vandaag' : capitalize(DAYS[workout.day].long)}
                </Text>
                <Text style={[styles.listName, done && styles.listNameDone]} numberOfLines={1}>
                  {workout.name}
                </Text>
                {done && <Icon icon={Check} size={icon.sizeSmall} color={colors.success} />}
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={styles.empty}>
          Nog geen workouts gepland. Ze verschijnen hier zodra je een schema kiest of maakt.
        </Text>
      )}

      <View style={styles.divider} />

      <View style={styles.streak} accessible accessibilityLabel={`Streak: ${streakWeeks} ${streakWeeks === 1 ? 'week' : 'weken'} op rij${streakAtStake ? `. ${STREAK_HINT}` : ''}`}>
        <Icon icon={Flame} color={streakWeeks > 0 ? colors.brandPrimary : colors.textMuted} />
        <Text style={styles.streakNumber} maxFontSizeMultiplier={1.3}>
          {streakWeeks}
        </Text>
        <View style={styles.streakTexts}>
          <Text style={styles.streakText}>{streakWeeks === 1 ? 'week op rij' : 'weken op rij'}</Text>
          {streakAtStake && <Text style={styles.streakHint}>{STREAK_HINT}</Text>}
        </View>
      </View>
    </View>
  );
}

const STREAK_HINT = 'Train deze week om je streak te houden.';

/** The text next to it always says the same, so the colour is only an extra. */
const STATUS_ICON: Record<WeekStatus['kind'], { icon: LucideIcon; color: string }> = {
  onTrack: { icon: Target, color: colors.textPrimary },
  atRisk: { icon: Clock, color: colors.warning },
  starting: { icon: Target, color: colors.textPrimary },
  missed: { icon: Target, color: colors.textMuted },
  reached: { icon: CircleCheck, color: colors.success },
};

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Day circles: big enough to read and tap later (36pt inside a 44pt column). */
const DOT = space[8] + space[1];
/** Width of the day column in the planned list, so the workout names line up. */
const DAY_COLUMN = space[12] * 2;

const styles = StyleSheet.create({
  card: { borderRadius: radius.md, backgroundColor: colors.surfaceCard, padding: space[4], gap: space[4] },
  header: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  title: { ...typography.headline, flex: 1, color: colors.textPrimary },
  counter: { ...typography.label, fontVariant: ['tabular-nums'], color: colors.textMuted },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: space[2] },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotTrained: { backgroundColor: colors.brandPrimary },
  dotToday: { borderWidth: 2, borderColor: colors.brandPrimary },
  dayLabel: { ...typography.caption, color: colors.textMuted },
  dayLabelToday: { color: colors.textPrimary },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.borderDivider },
  list: { gap: space[3] },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  listDay: { ...typography.label, width: DAY_COLUMN, color: colors.textMuted },
  listDayToday: { color: colors.brandPrimary },
  listName: { ...typography.body, flex: 1, color: colors.textPrimary },
  listNameDone: { color: colors.textSecondary },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  goalText: { ...typography.body, flex: 1, color: colors.textPrimary },
  setGoal: { ...typography.body, flex: 1, color: colors.textPrimary },
  pressed: { opacity: 0.5 },
  streakTexts: { flex: 1 },
  streakHint: { ...typography.caption, color: colors.textMuted },
  empty: { ...typography.body, color: colors.textSecondary },
  streak: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  streakNumber: { ...typography.title, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  streakText: { ...typography.body, color: colors.textSecondary },
});
