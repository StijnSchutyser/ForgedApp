import { NOT_NOW } from '../lib/errors';
import { isDatabaseBehind, supabase } from '../lib/supabase';
import type { Reply } from './types';

/** The replies the user got on their workouts, newest first (row level security). None as long as the SQL hasn't run. */
export async function fetchReplies(): Promise<Reply[]> {
  const { data, error } = await supabase
    .from('workout_replies')
    .select('id, workout_id, trainer_id, trainer_name, message, sent_at')
    .order('sent_at', { ascending: false });
  if (error && !isDatabaseBehind(error)) throw error;
  return data ?? [];
}

/** For the trainer: what they wrote back to a client. Null when they aren't linked, or as long as the SQL hasn't run. */
export async function fetchSentReplies(clientId: string): Promise<Reply[] | null> {
  const { data, error } = await supabase.rpc('workout_replies_of', { p_client_id: clientId });
  if (error && !isDatabaseBehind(error)) throw error;
  return data ?? null;
}

/** For the trainer: writes back on a workout, or changes what they wrote. An empty message takes it away. */
export async function sendReply(clientId: string, workoutId: string, message: string) {
  const { error } = await supabase.rpc('reply_to_workout', {
    p_client_id: clientId,
    p_workout_id: workoutId,
    p_message: message,
  });
  if (!error) return;
  if (isDatabaseBehind(error)) throw new Error(NOT_NOW);
  if (error.message === 'not_linked') throw new Error('Deze klant is niet meer met je gekoppeld.');
  if (error.message === 'no_workout') throw new Error('Deze workout is verwijderd of wordt niet meer gedeeld.');
  throw new Error('Je antwoord kon niet verstuurd worden. Probeer het opnieuw.');
}
