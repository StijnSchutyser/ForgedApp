import { FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ListRow, ListSection } from '../components/List';
import { colors, layout } from '../design-system/theme';
import { dateText, monthText, setsText } from './format';
import { setCount } from './stats';
import type { Workout } from './types';

/** Splits workouts, newest first, into months. */
function byMonth(workouts: Workout[]) {
  const months: { title: string; workouts: Workout[] }[] = [];
  for (const workout of workouts) {
    const title = monthText(new Date(workout.started_at));
    const current = months.at(-1);
    if (current?.title === title) current.workouts.push(workout);
    else months.push({ title, workouts: [workout] });
  }
  return months;
}

type Props = {
  /** Newest first. */
  workouts: Workout[];
  /** Something about a workout to show next to its date. */
  note?: (workout: Workout) => string | false | null | undefined;
  onOpen: (workout: Workout) => void;
};

/** A long list of workouts, month by month. */
export default function WorkoutList({ workouts, note, onOpen }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        contentContainerStyle={styles.content}
        data={byMonth(workouts)}
        keyExtractor={(month) => month.title}
        renderItem={({ item }) => (
          <ListSection title={item.title}>
            {item.workouts.map((workout) => (
              <ListRow
                key={workout.id}
                label={workout.name}
                detail={[dateText(new Date(workout.started_at)), note?.(workout)].filter(Boolean).join(' · ')}
                value={setsText(setCount(workout))}
                accessibilityHint="Opent de workout"
                onPress={() => onOpen(workout)}
              />
            ))}
          </ListSection>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
});
