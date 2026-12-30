import { supabase } from '../lib/supabase';
import { DEFAULT_REST, plannedTarget } from './targets';
import type { Plan, PlanExercise, PlanInput } from './types';

/** The user's own plans (row level security), newest first. */
export async function fetchPlans(): Promise<Plan[]> {
  const { data, error } = await supabase
    .from('workout_plans')
    // All columns: naming trainer_id would fail as long as its SQL hasn't run.
    .select('*, exercises:workout_plan_exercises(*)')
    .order('created_at', { ascending: false })
    .order('position', { referencedTable: 'exercises' });
  if (error) throw error;
  return data.map((plan) => ({ ...plan, exercises: plan.exercises.map(toPlanExercise) }));
}

/** A row of workout_plan_exercises. Options are missing when an older version of the app kept it on the device. */
export function toPlanExercise(e: Partial<PlanExercise> & Pick<PlanExercise, 'part' | 'exercise_id'>): PlanExercise {
  return {
    part: e.part,
    exercise_id: e.exercise_id,
    sets: e.sets ?? null,
    reps_min: e.reps_min ?? null,
    reps_max: e.reps_max ?? null,
    reps_per_set: e.reps_per_set ?? null,
    seconds: e.seconds ?? null,
    seconds_max: e.seconds_max ?? null,
    steps: e.steps ?? null,
    rest_seconds: e.rest_seconds ?? DEFAULT_REST,
    rest_max_seconds: e.rest_max_seconds ?? null,
    tempo: e.tempo ?? null,
    note: e.note ?? null,
    block: e.block ?? null,
  };
}

/** The exercises the way save_own_plan() and save_client_plan() want them. */
export const exerciseRows = (exercises: PlanExercise[]) => exercises.map((e) => ({ ...e, ...plannedTarget(e.exercise_id, e) }));

/** Creates a plan, or changes the existing one when an id is given. Its exercises are saved in the same step. */
export async function savePlan(input: PlanInput, id?: string) {
  const { error } = await supabase.rpc('save_own_plan', {
    p_id: id ?? null,
    p_name: input.name,
    p_description: input.description,
    p_tags: input.tags,
    p_exercises: exerciseRows(input.exercises),
  });
  if (error) throw error;
}

export async function deletePlan(id: string) {
  const { error } = await supabase.from('workout_plans').delete().eq('id', id);
  if (error) throw error;
}
