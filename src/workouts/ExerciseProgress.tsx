import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ListRow, ListSection } from '../components/List';
import SectionHeading from '../components/SectionHeading';
import { colors, layout, space, surfaces, typography } from '../design-system/theme';
import { amountUnit, stepsText, timeAmountText, timeNumber, type AmountUnit } from '../exercises/amount';
import type { UnitSystem } from '../profile/types';
import { loggedUnit } from './draft';
import { dateText, setText, shortDate, shortSetText, unitLabel, weightNumber, weightText } from './format';
import LineChart from './LineChart';
import { exerciseSessions, personalRecords, sameCount, type ExerciseSession } from './stats';
import type { LoggedSet, Workout } from './types';

/** Enough to see where it goes; more would only squeeze the line. */
const MAX_SESSIONS = 30;
/** How far back "N weken geleden" looks. */
const LOOK_BACK_DAYS = 42;
const DAY = 86_400_000;
const NUMBERS = ['', 'een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf'];

/** What counts for an exercise: the weight, or without weight the reps or the time. */
type Measure = {
  title: string;
  value: (set: LoggedSet) => number;
  /** "10 kg" */
  text: (value: number) => string;
  /** The same as a number on the axis of the chart. */
  axis: (value: number) => number;
  unit: string;
};

function measureOf(sessions: ExerciseSession[], units: UnitSystem, unit: AmountUnit): Measure {
  if (sessions.some(({ best }) => best.weight_kg)) {
    return {
      title: 'Zwaarste set',
      value: (set) => set.weight_kg ?? 0,
      text: (kg) => weightText(kg, units),
      axis: (kg) => Number(weightNumber(kg, units).replace(',', '.')),
      unit: unitLabel(units),
    };
  }
  if (unit === 'reps') {
    return { title: 'Meeste reps', value: (set) => set.reps ?? 0, text: (n) => `${n} reps`, axis: (n) => n, unit: 'reps' };
  }
  if (unit === 'steps') {
    return { title: 'Meeste stappen', value: (set) => set.steps ?? 0, text: stepsText, axis: (n) => n, unit: 'stappen' };
  }
  return {
    title: 'Langste tijd',
    value: (set) => set.seconds ?? 0,
    text: (seconds) => timeAmountText(seconds, unit),
    axis: (seconds) => Number(timeNumber(seconds, unit).replace(',', '.')),
    unit: unit === 'minutes' ? 'minuten' : 'seconden',
  };
}

/** "10 kg meer dan zes weken geleden"; null when it isn't more, or it is too early to say. */
function gainText(sessions: ExerciseSession[], { value, text }: Measure): string | null {
  const [latest] = sessions;
  const time = (session: ExerciseSession) => Date.parse(session.date);
  const before = sessions.find((s) => time(latest) - time(s) >= LOOK_BACK_DAYS * DAY) ?? sessions.at(-1)!;
  const weeks = Math.round((time(latest) - time(before)) / (7 * DAY));
  const gain = value(latest.best) - value(before.best);
  if (weeks < 1 || gain <= 0) return null;
  return `${text(gain)} meer dan ${weeks === 1 ? 'een week' : `${NUMBERS[weeks] ?? weeks} weken`} geleden`;
}

type Props = {
  exerciseId: string;
  workouts: Workout[];
  units: UnitSystem;
  onOpen: (workoutId: string) => void;
};

/** One exercise over time: the best set, a line of the best set per workout, and every time it was done. */
export default function ExerciseProgress({ exerciseId, workouts, units, onOpen }: Props) {
  const sessions = exerciseSessions(workouts, exerciseId);
  const record = personalRecords(workouts).find((r) => r.exerciseId === exerciseId);
  if (!record) return <Text style={styles.missing}>Deze oefening heb je nog niet gelogd.</Text>;

  const unit = loggedUnit([record.best], amountUnit(exerciseId));
  // A line of only times, only steps or only reps: they don't fit on one scale.
  const comparable = sessions.filter(({ best }) => sameCount(best, record.best));
  const measure = measureOf(comparable, units, unit);
  const recent = comparable.slice(0, MAX_SESSIONS).reverse();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.head}>
          <Text style={styles.eyebrow}>{measure.title}</Text>
          <Text style={styles.metric} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
            {shortSetText(record.best, units, unit)}
          </Text>
          <Text style={styles.body}>
            {gainText(comparable, measure) ?? `Gehaald op ${dateText(new Date(record.date))}`}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.caption}>
            {measure.title} per workout{!['reps', 'stappen'].includes(measure.unit) && `, in ${measure.unit}`}
          </Text>
          {recent.length > 1 ? (
            <LineChart
              points={recent.map(({ date, best }) => ({ at: new Date(date), value: measure.axis(measure.value(best)) }))}
              label={`Van ${measure.text(measure.value(recent[0].best))} op ${shortDate(new Date(recent[0].date))} naar ${measure.text(
                measure.value(comparable[0].best),
              )} op ${shortDate(new Date(comparable[0].date))}. Elke keer staat in de lijst hieronder.`}
            />
          ) : (
            <Text style={styles.body}>Na de volgende workout met deze oefening zie je hier een lijn.</Text>
          )}
        </View>

        <View style={styles.section}>
          <SectionHeading>Vorige keren</SectionHeading>
          <ListSection>
            {sessions.slice(0, MAX_SESSIONS).map(({ workoutId, date, best }) => (
              <ListRow
                key={workoutId}
                label={dateText(new Date(date))}
                value={setText(best, units, unit)}
                accessibilityHint="Opent de workout"
                onPress={() => onOpen(workoutId)}
              />
            ))}
          </ListSection>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  head: { gap: space[1] },
  eyebrow: { ...typography.eyebrow, color: colors.textSecondary },
  metric: { ...typography.metric, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
  card: { ...surfaces.card, padding: space[4], gap: space[3] },
  caption: { ...typography.label, color: colors.textSecondary },
  section: { gap: space[3] },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
