import { router, Stack, useLocalSearchParams } from 'expo-router';

import { exerciseName } from '../../../../exercises/library';
import ClientMissing from '../../../../pro/ClientMissing';
import { useClient } from '../../../../pro/ClientsProvider';
import { useProfile } from '../../../../profile/ProfileProvider';
import ExerciseProgress from '../../../../workouts/ExerciseProgress';

/** How a client is doing on one exercise, in the trainer's own units. */
export default function ClientExerciseScreen() {
  const { id, exerciseId } = useLocalSearchParams<{ id: string; exerciseId: string }>();
  const { client, failed, refresh } = useClient(id);
  const { profile } = useProfile();

  if (!client) return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;
  return (
    <>
      <Stack.Screen options={{ title: exerciseName(exerciseId) }} />
      <ExerciseProgress
        exerciseId={exerciseId}
        workouts={client.workouts}
        units={profile?.unit_system ?? 'metric'}
        onOpen={(workoutId) =>
          router.push({ pathname: '/client/[id]/workout/[workoutId]', params: { id, workoutId } })
        }
      />
    </>
  );
}
