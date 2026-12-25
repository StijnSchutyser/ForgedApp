import { DATABASE_BEHIND, isDatabaseBehind, supabase } from '../lib/supabase';
import type { Workout, WorkoutInput } from './types';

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

/** Saves a finished workout. Safe to repeat: the same start time never makes a second workout. */
export async function saveWorkout(input: WorkoutInput): Promise<Workout> {
  const { data, error } = await supabase
    .from('workouts')
    .upsert(input, { onConflict: 'user_id,started_at' })
    .select(COLUMNS)
    .single();
  // The plan was deleted during the workout: keep the workout, without the link.
  if (error?.code === FOREIGN_KEY_VIOLATION && input.plan_id) return saveWorkout({ ...input, plan_id: null });
  if (isDatabaseBehind(error)) throw new Error(DATABASE_BEHIND);
  if (error) throw error;
  return data;
}

export async function deleteWorkout(id: string) {
  const { error } = await supabase.from('workouts').delete().eq('id', id);
  if (error) throw error;
}
