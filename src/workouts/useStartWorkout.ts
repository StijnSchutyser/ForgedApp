import { router } from 'expo-router';
import { Dumbbell } from 'lucide-react-native';

import { openActionSheet } from '../components/ActionSheet';
import { findExercise } from '../exercises/library';
import { exercisesInPart, PLAN_PARTS, type Plan } from '../plans/types';
import { useTrainers } from '../pro/TrainersProvider';
import { useProfile } from '../profile/ProfileProvider';
import { newExercise } from './draft';
import { useDraft } from './DraftProvider';
import { previousSets } from './stats';
import { useWorkouts } from './WorkoutsProvider';

/** The plan whose workout is going on; null without one. Nothing is going on yet during the check-in. */
export function useRunningPlanId() {
  const { draft } = useDraft();
  return draft && draft.phase !== 'checkIn' ? draft.planId : null;
}

/** Starts a workout from a plan, or an empty one, and opens the logging screen. Goes on with one that already runs. */
export function useStartWorkout() {
  const { draft, setDraft } = useDraft();
  const { workouts } = useWorkouts();
  const { profile } = useProfile();
  const { trainers } = useTrainers();

  function start(plan?: Plan) {
    const planned = plan ? PLAN_PARTS.flatMap((part) => exercisesInPart(plan.exercises, part.key)) : [];
    setDraft({
      planId: plan?.id ?? null,
      name: plan?.name ?? 'Workout',
      startedAt: new Date().toISOString(),
      units: profile?.unit_system ?? 'metric',
      phase: trainers.length ? 'checkIn' : 'training',
      exercises: planned.flatMap(({ part: _, exercise_id, block, ...target }) => {
        const exercise = findExercise(exercise_id);
        return exercise ? [newExercise(exercise, previousSets(workouts ?? [], exercise_id, plan?.id), target, block)] : [];
      }),
    });
    router.push('/workout/active');
  }

  return (plan?: Plan) => {
    // During the check-in nothing is done yet, so nothing gets lost.
    if (!draft || draft.phase === 'checkIn') return start(plan);
    if (plan && draft.planId === plan.id) return router.push('/workout/active');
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
