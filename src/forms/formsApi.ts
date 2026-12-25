import { isDatabaseBehind, supabase } from '../lib/supabase';
import type { Answers, FormKey } from './questions';
import { NOT_NOW } from '../lib/errors';

/** A form as it was sent: a row of public.client_forms. */
export type SubmittedForm = { form: FormKey; answers: Answers; submitted_at: string };

/** For the trainer: a client sent a form. */
export type FormSubmission = {
  client_id: string;
  first_name: string | null;
  last_name: string | null;
  form: FormKey;
  submitted_at: string;
};

/** The forms the user sent (row level security). */
export async function fetchForms(): Promise<SubmittedForm[]> {
  const { data, error } = await supabase.from('client_forms').select('form, answers, submitted_at');
  if (error) throw error;
  return data;
}

/** Sends a form to the user's trainer, or replaces the answers from before. */
export async function submitForm(form: FormKey, answers: Answers) {
  const { error } = await supabase.rpc('submit_client_form', { p_form: form, p_answers: answers });
  if (error) {
    throw new Error(
      isDatabaseBehind(error)
        ? NOT_NOW
        : 'Versturen is niet gelukt. Je antwoorden zijn bewaard op dit toestel. Probeer het opnieuw.',
    );
  }
}

/** For the trainer: the forms a client sent. Null when they aren't linked, or as long as the SQL hasn't run. */
export async function fetchClientForms(clientId: string): Promise<SubmittedForm[] | null> {
  const { data, error } = await supabase.rpc('client_forms_of', { p_client_id: clientId });
  if (error && !isDatabaseBehind(error)) throw error;
  return data ?? null;
}

/** For the trainer: which forms their clients sent. */
export async function fetchSubmissions(): Promise<FormSubmission[]> {
  const { data, error } = await supabase.rpc('submitted_client_forms');
  if (error) throw error;
  return data;
}
