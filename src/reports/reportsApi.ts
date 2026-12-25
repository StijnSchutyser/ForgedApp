import { NOT_NOW } from '../lib/errors';
import { isDatabaseBehind, supabase } from '../lib/supabase';
import type { Report, ReportContent } from './types';

/** The reports the user got, newest first (row level security). None as long as the SQL hasn't run. */
export async function fetchReports(): Promise<Report[]> {
  const { data, error } = await supabase
    .from('client_reports')
    .select('id, trainer_id, trainer_name, message, content, created_at')
    .order('created_at', { ascending: false });
  if (error && !isDatabaseBehind(error)) throw error;
  return data ?? [];
}

/** For the trainer: the reports they sent to a client. Null when they aren't linked, or as long as the SQL hasn't run. */
export async function fetchSentReports(clientId: string): Promise<Report[] | null> {
  const { data, error } = await supabase.rpc('client_reports_of', { p_client_id: clientId });
  if (error && !isDatabaseBehind(error)) throw error;
  return data ?? null;
}

/** For the trainer: sends a report. Returns its id. */
export async function sendReport(clientId: string, message: string, content: ReportContent): Promise<string> {
  const { data, error } = await supabase.rpc('send_client_report', {
    p_client_id: clientId,
    p_message: message,
    p_content: content,
  });
  if (!error) return data;
  if (isDatabaseBehind(error)) throw new Error(NOT_NOW);
  throw new Error(
    error.message === 'not_linked'
      ? 'Deze klant is niet meer met je gekoppeld.'
      : 'Het rapport kon niet verstuurd worden. Probeer het opnieuw.',
  );
}
