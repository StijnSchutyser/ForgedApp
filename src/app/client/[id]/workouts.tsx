import { router, useLocalSearchParams } from 'expo-router';
import { Dumbbell } from 'lucide-react-native';
import { FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import EmptyState from '../../../components/EmptyState';
import { ListRow, ListSection } from '../../../components/List';
import { colors, layout } from '../../../design-system/theme';
import ClientMissing from '../../../pro/ClientMissing';
import { useClient } from '../../../pro/ClientsProvider';
import { dateText, monthText, setsText } from '../../../workouts/format';
import { setCount } from '../../../workouts/stats';
import type { Workout } from '../../../workouts/types';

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

/** Every workout of a client, month by month. */
export default function ClientWorkoutsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { client, failed, refresh } = useClient(id);

  if (!client) return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;

  if (client.workouts.length === 0) {
    return (
      <EmptyState
        icon={Dumbbell}
        title="Nog geen workouts"
        body="Zodra je klant een workout logt, zie je hier de sets en gewichten."
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        contentContainerStyle={styles.content}
        data={byMonth(client.workouts)}
        keyExtractor={(month) => month.title}
        renderItem={({ item }) => (
          <ListSection title={item.title}>
            {item.workouts.map((workout) => (
              <ListRow
                key={workout.id}
                label={workout.name}
                detail={[dateText(new Date(workout.started_at)), workout.review?.for_trainer && 'Opmerking voor jou']
                  .filter(Boolean)
                  .join(' · ')}
                value={setsText(setCount(workout))}
                accessibilityHint="Opent de workout"
                onPress={() =>
                  router.push({
                    pathname: '/client/[id]/workout/[workoutId]',
                    params: { id, workoutId: workout.id },
                  })
                }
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
