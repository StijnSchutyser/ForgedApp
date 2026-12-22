import { supabase } from '../lib/supabase';
import type { Plan, PlanInput } from './types';

/** The user's own plans (row level security), newest first. */
export async function fetchPlans(): Promise<Plan[]> {
  const { data, error } = await supabase
    .from('workout_plans')
    .select('id, name, description, tags, created_at, exercises:workout_plan_exercises(part, exercise_id)')
    .order('created_at', { ascending: false })
    .order('position', { referencedTable: 'exercises' });
  if (error) throw error;
  return data;
}

/** Creates a plan, or changes the existing one when an id is given. Its exercises are saved in the same step. */
export async function savePlan(input: PlanInput, id?: string) {
  const { error } = await supabase.rpc('save_workout_plan', {
    p_id: id ?? null,
    p_name: input.name,
    p_description: input.description,
    p_tags: input.tags,
    p_exercises: input.exercises,
  });
  if (error) throw error;
}

export async function deletePlan(id: string) {
  const { error } = await supabase.from('workout_plans').delete().eq('id', id);
  if (error) throw error;
}
