import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout, space, typography } from '../../../../design-system/theme';
import ClientMissing from '../../../../pro/ClientMissing';
import { useClient } from '../../../../pro/ClientsProvider';
import { useProfile } from '../../../../profile/ProfileProvider';
import WorkoutDetails from '../../../../workouts/WorkoutDetails';

/** A workout of a client, to read only. */
export default function ClientWorkoutScreen() {
  const { id, workoutId } = useLocalSearchParams<{ id: string; workoutId: string }>();
  const { client, failed, refresh } = useClient(id);
  const { profile } = useProfile();

  if (!client) return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;
  const workout = client.workouts.find((w) => w.id === workoutId);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: workout?.name ?? 'Workout' }} />
      <ScrollView contentContainerStyle={styles.content}>
        {workout ? (
          <WorkoutDetails workout={workout} units={profile?.unit_system ?? 'metric'} />
        ) : (
          <Text style={styles.missing}>Deze workout is niet gevonden.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
