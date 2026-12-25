import { Dumbbell, Flame, HeartPulse, Scale, Snowflake, Sparkles, type LucideIcon } from 'lucide-react-native';

import { findExercise } from '../exercises/library';
import { groupBlocks, tidyBlocks } from './blocks';
import { defaultTarget, type ExerciseTarget } from './targets';

export const NAME_MAX = 60;
export const DESCRIPTION_MAX = 300;

/** A row of public.workout_plans. */
export type Plan = {
  id: string;
  name: string;
  description: string | null;
  tags: string[];
  /** In order; see exercisesInPart(). */
  exercises: PlanExercise[];
  created_at: string;
  /** The trainer who sent it; empty for a plan the user made. Missing until its SQL has run. */
  trainer_id?: string | null;
};

/** "1 oefening" or "6 oefeningen" */
export const exercisesText = ({ exercises }: Plan) =>
  exercises.length === 1 ? '1 oefening' : `${exercises.length} oefeningen`;

/** All sets of a plan together; exercises without a number of sets don't count. */
export const plannedSets = ({ exercises }: Pick<Plan, 'exercises'>) =>
  exercises.reduce((sum, exercise) => sum + (exercise.sets ?? 0), 0);

/** An exercise in a plan. exercise_id points to the library (src/exercises/library.ts). */
export type PlanExercise = ExerciseTarget & {
  part: PartKey;
  exercise_id: string;
  /** Exercises with the same number are a superset or circuit; see blocks.ts. */
  block: number | null;
};

export type PlanInput = Pick<Plan, 'name' | 'description' | 'tags' | 'exercises'>;

export type PartKey = 'warmup' | 'balance' | 'skill' | 'strength' | 'cardio' | 'cooldown';

/** The fixed parts of a plan, in training order. */
export const PLAN_PARTS: { key: PartKey; label: string; icon: LucideIcon }[] = [
  { key: 'warmup', label: 'Warm-up', icon: Flame },
  { key: 'balance', label: 'Balansoefeningen', icon: Scale },
  { key: 'skill', label: 'Skill-oefeningen', icon: Sparkles },
  { key: 'strength', label: 'Krachttraining', icon: Dumbbell },
  { key: 'cardio', label: 'Cardio', icon: HeartPulse },
  { key: 'cooldown', label: 'Cooldown', icon: Snowflake },
];

/** The exercises in one part of a plan, in order. */
export function exercisesInPart(exercises: PlanExercise[], part: PartKey): PlanExercise[] {
  return exercises.filter((e) => e.part === part);
}

/** Moves an exercise, or its whole superset or circuit, to another place within its part. */
export function moveInPart(exercises: PlanExercise[], part: PartKey, from: number, to: number): PlanExercise[] {
  const groups = groupBlocks(exercisesInPart(exercises, part));
  const [moved] = groups.splice(from, 1);
  groups.splice(to, 0, moved);
  return [...exercises.filter((e) => e.part !== part), ...groups.flat().map(({ item }) => item)];
}

/** Chooses the exercises of one part. Ones that were already in it keep their sets, reps and options. */
export function withPart(exercises: PlanExercise[], part: PartKey, ids: string[]): PlanExercise[] {
  const current = exercisesInPart(exercises, part);
  return tidyBlocks([
    ...exercises.filter((e) => e.part !== part),
    ...ids.map(
      (exercise_id) =>
        current.find((e) => e.exercise_id === exercise_id) ?? {
          part,
          exercise_id,
          block: null,
          ...defaultTarget(findExercise(exercise_id), part),
        },
    ),
  ]);
}
