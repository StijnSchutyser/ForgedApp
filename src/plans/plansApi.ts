import { supabase } from '../lib/supabase';
import { tidyTarget } from './targets';
import type { Plan, PlanInput } from './types';

/** The user's own plans (row level security), newest first. */
export async function fetchPlans(): Promise<Plan[]> {
  const { data, error } = await supabase
    .from('workout_plans')
    .select('id, name, description, tags, created_at, exercises:workout_plan_exercises(*)')
    .order('created_at', { ascending: false })
    .order('position', { referencedTable: 'exercises' });
  if (error) throw error;
  return data.map((plan) => ({
    ...plan,
    // The sets and reps are missing as long as their columns don't exist yet.
    exercises: plan.exercises.map((e) => ({
      part: e.part,
      exercise_id: e.exercise_id,
      sets: e.sets ?? null,
      reps_min: e.reps_min ?? null,
      reps_max: e.reps_max ?? null,
      seconds: e.seconds ?? null,
    })),
  }));
}

/** Creates a plan, or changes the existing one when an id is given. Its exercises are saved in the same step. */
export async function savePlan(input: PlanInput, id?: string) {
  const { error } = await supabase.rpc('save_plan', {
    p_id: id ?? null,
    p_name: input.name,
    p_description: input.description,
    p_tags: input.tags,
    p_exercises: input.exercises.map((e) => ({ ...e, ...tidyTarget(e) })),
  });
  if (error) throw error;
}

export async function deletePlan(id: string) {
  const { error } = await supabase.from('workout_plans').delete().eq('id', id);
  if (error) throw error;
}
