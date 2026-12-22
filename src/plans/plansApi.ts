import { supabase } from '../lib/supabase';
import type { Plan, PlanInput } from './types';

/** The user's own plans (row level security), newest first. */
export async function fetchPlans(): Promise<Plan[]> {
  const { data, error } = await supabase
    .from('workout_plans')
    .select('id, name, description, tags, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

/** Creates a plan, or changes the existing one when an id is given. */
export async function savePlan(input: PlanInput, id?: string) {
  const table = supabase.from('workout_plans');
  // .select().single() makes it an error when no row was saved.
  const { error } = await (id ? table.update(input).eq('id', id) : table.insert(input)).select('id').single();
  if (error) throw error;
}

export async function deletePlan(id: string) {
  const { error } = await supabase.from('workout_plans').delete().eq('id', id);
  if (error) throw error;
}
