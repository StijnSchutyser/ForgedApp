import { Dumbbell, Flame, HeartPulse, Scale, Snowflake, Sparkles, type LucideIcon } from 'lucide-react-native';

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
};

/** An exercise in a plan. exercise_id points to the library (src/exercises/library.ts). */
export type PlanExercise = { part: PartKey; exercise_id: string };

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

/** The exercise ids in one part of a plan, in order. */
export function exercisesInPart(exercises: PlanExercise[], part: PartKey): string[] {
  return exercises.filter((e) => e.part === part).map((e) => e.exercise_id);
}

/** Replaces the exercises of one part and leaves the other parts alone. */
export function withPart(exercises: PlanExercise[], part: PartKey, ids: string[]): PlanExercise[] {
  return [...exercises.filter((e) => e.part !== part), ...ids.map((exercise_id) => ({ part, exercise_id }))];
}
