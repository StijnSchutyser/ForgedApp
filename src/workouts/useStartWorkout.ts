import { router } from 'expo-router';
import { Dumbbell } from 'lucide-react-native';

import { openActionSheet } from '../components/ActionSheet';
import { findExercise } from '../exercises/library';
import { exercisesInPart, PLAN_PARTS, type Plan } from '../plans/types';
import { useProfile } from '../profile/ProfileProvider';
import { newExercise } from './draft';
import { useDraft } from './DraftProvider';
import { previousSets } from './stats';
import { useWorkouts } from './WorkoutsProvider';

/** Starts a workout from a plan, or an empty one, and opens the logging screen. */
export function useStartWorkout() {
  const { draft, setDraft } = useDraft();
  const { workouts } = useWorkouts();
  const { profile } = useProfile();

  function start(plan?: Plan) {
    const planned = plan ? PLAN_PARTS.flatMap((part) => exercisesInPart(plan.exercises, part.key)) : [];
    setDraft({
      planId: plan?.id ?? null,
      name: plan?.name ?? 'Workout',
      startedAt: new Date().toISOString(),
      units: profile?.unit_system ?? 'metric',
      exercises: planned.flatMap(({ exercise_id, sets, reps_min, reps_max, seconds }) => {
        const exercise = findExercise(exercise_id);
        const target = { sets, reps_min, reps_max, seconds };
        return exercise ? [newExercise(exercise, previousSets(workouts ?? [], exercise_id), target)] : [];
      }),
    });
    router.push('/workout/active');
  }

  return (plan?: Plan) => {
    if (!draft) return start(plan);
    openActionSheet({
      icon: Dumbbell,
      title: 'Je hebt nog een workout lopen',
      body: `"${draft.name}" is nog niet afgerond.`,
      actions: [
        { label: 'Verder gaan', onPress: () => router.push('/workout/active') },
        { label: 'Weggooien en nieuwe starten', variant: 'destructive', onPress: () => start(plan) },
      ],
    });
  };
}
