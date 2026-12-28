import { isDatabaseBehind, supabase } from '../lib/supabase';
import type { Workout, WorkoutInput } from './types';
import { NOT_NOW } from '../lib/errors';

/** Every column, so workouts also load while the newest SQL hasn't run yet. */
const COLUMNS = '*';
/** Postgres: the row points to something that doesn't exist (any more). */
const FOREIGN_KEY_VIOLATION = '23503';

/** The user's own workouts (row level security), newest first. Supabase returns at most 1000. */
export async function fetchWorkouts(): Promise<Workout[]> {
  const { data, error } = await supabase
    .from('workouts')
    .select(COLUMNS)
    .order('started_at', { ascending: false });
  if (error) throw error;
  return data;
}

/** Supabase returns at most this many rows at once. */
export const PAGE_SIZE = 1000;

/** Really all of the user's own workouts, newest first, also when there are more than fit in one answer. */
export async function fetchAllWorkouts(): Promise<Workout[]> {
  const all: Workout[] = [];
  for (;;) {
    const { data, error } = await supabase
      .from('workouts')
      .select(COLUMNS)
      .order('started_at', { ascending: false })
      .range(all.length, all.length + PAGE_SIZE - 1);
    if (error) throw error;
    all.push(...data);
    if (data.length < PAGE_SIZE) return all;
  }
}

/** Saves a finished workout. Safe to repeat: the same start time never makes a second workout. */
export async function saveWorkout(input: WorkoutInput): Promise<Workout> {
  const { data, error } = await supabase
    .from('workouts')
    .upsert(input, { onConflict: 'user_id,started_at' })
    .select(COLUMNS)
    .single();
  // The plan was deleted during the workout: keep the workout, without the link.
  if (error?.code === FOREIGN_KEY_VIOLATION && input.plan_id) return saveWorkout({ ...input, plan_id: null });
  if (isDatabaseBehind(error)) throw new Error(NOT_NOW);
  if (error) throw error;
  return data;
}

/** Changes a saved workout. Everything else about it stays: when it was, the answers, whether it is shared. */
export async function updateWorkout(id: string, change: Pick<Workout, 'name' | 'exercises'>): Promise<Workout> {
  const { data, error } = await supabase.from('workouts').update(change).eq('id', id).select(COLUMNS).single();
  if (error) throw error;
  return data;
}

export async function deleteWorkout(id: string) {
  const { error } = await supabase.from('workouts').delete().eq('id', id);
  if (error) throw error;
}
