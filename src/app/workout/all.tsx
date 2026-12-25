import { router } from 'expo-router';

import { useWorkouts } from '../../workouts/WorkoutsProvider';
import WorkoutList from '../../workouts/WorkoutList';

/** Every workout of the user, month by month. */
export default function AllWorkoutsScreen() {
  const { workouts } = useWorkouts();
  return (
    <WorkoutList
      workouts={workouts ?? []}
      onOpen={({ id }) => router.push({ pathname: '/workout/[id]', params: { id } })}
    />
  );
}
