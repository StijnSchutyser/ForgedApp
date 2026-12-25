import { router, Stack, useLocalSearchParams } from 'expo-router';

import { exerciseName } from '../../exercises/library';
import { useProfile } from '../../profile/ProfileProvider';
import ExerciseProgress from '../../workouts/ExerciseProgress';
import { useWorkouts } from '../../workouts/WorkoutsProvider';

/** How the user is doing on one exercise. */
export default function ExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { workouts } = useWorkouts();
  const { profile } = useProfile();
  return (
    <>
      <Stack.Screen options={{ title: exerciseName(id) }} />
      <ExerciseProgress
        exerciseId={id}
        workouts={workouts ?? []}
        units={profile?.unit_system ?? 'metric'}
        onOpen={(workoutId) => router.push({ pathname: '/workout/[id]', params: { id: workoutId } })}
      />
    </>
  );
}
