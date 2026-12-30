import type { PostgrestError } from '@supabase/supabase-js';

import { fetchClientForms } from '../forms/formsApi';
import { isDatabaseBehind, supabase } from '../lib/supabase';
import { exerciseRows, toPlanExercise } from '../plans/plansApi';
import type { PlanInput } from '../plans/types';
import { fetchSentReplies } from '../replies/repliesApi';
import { fetchSentReports } from '../reports/reportsApi';
import type { ClientSignals } from './signals';
import type { Client, ClientDetails, LinkCode, ProAccount, Trainer } from './types';
import { NOT_NOW } from '../lib/errors';

/** Postgres: the row already exists. */
const UNIQUE_VIOLATION = '23505';
/** The errors redeem_link_code() and the functions for plans of a client raise. */
const RAISED_ERRORS: Record<string, string> = {
  invalid_code: 'Deze code is verlopen of al gebruikt. Vraag je klant om een nieuwe QR-code.',
  own_code: 'Dit is je eigen code. Scan de code op de telefoon van je klant.',
  no_pro_access: 'Je hebt geen professioneel account om klanten te koppelen.',
  not_linked: 'Deze klant is niet meer met je gekoppeld.',
  plan_not_found: 'Je klant heeft dit schema intussen verwijderd.',
};

function readable(error: PostgrestError, fallback: string) {
  if (isDatabaseBehind(error)) return new Error(NOT_NOW);
  return new Error(RAISED_ERRORS[error.message] ?? fallback);
}

const COLUMNS = 'business_name, plan, created_at';

/** The user's professional account (row level security); null when they don't have one. */
export async function fetchProAccount(): Promise<ProAccount | null> {
  const { data, error } = await supabase.from('pro_accounts').select(COLUMNS).maybeSingle();
  if (error) throw error;
  return data;
}

/** Starts a professional account. Later this is where the subscription comes first. */
export async function createProAccount(): Promise<ProAccount> {
  const { error } = await supabase.from('pro_accounts').insert({ business_name: null });
  if (error && error.code !== UNIQUE_VIOLATION) {
    throw readable(error, 'Je professionele account kon niet gemaakt worden. Probeer het opnieuw.');
  }
  const account = await fetchProAccount();
  if (!account) throw new Error('Je professionele account kon niet geladen worden. Probeer het opnieuw.');
  return account;
}

export async function saveBusinessName(userId: string, business_name: string | null) {
  const { error } = await supabase.from('pro_accounts').update({ business_name }).eq('user_id', userId);
  if (error) throw error;
}

/** Stops the professional account; the links with clients go with it. */
export async function deleteProAccount(userId: string) {
  const { error } = await supabase.from('pro_accounts').delete().eq('user_id', userId);
  if (error) throw error;
}

/** For the client: a new code to show as QR code. The previous one stops working. */
export async function createLinkCode(): Promise<LinkCode> {
  const { data, error } = await supabase.rpc('create_link_code').single<LinkCode>();
  if (error) throw readable(error, 'Je QR-code kon niet gemaakt worden. Probeer het opnieuw.');
  return data;
}

/** For the trainer: links the client who shows this code. Returns the client's id. */
export async function redeemLinkCode(code: string): Promise<string> {
  const { data, error } = await supabase.rpc('redeem_link_code', { p_code: code });
  if (error) throw readable(error, 'Koppelen is niet gelukt. Controleer je internetverbinding en probeer het opnieuw.');
  return data;
}

export async function fetchTrainers(): Promise<Trainer[]> {
  const { data, error } = await supabase.rpc('my_trainers');
  if (error) throw readable(error, 'Je koppelingen konden niet geladen worden.');
  return data;
}

export async function fetchClients(): Promise<Client[]> {
  const { data, error } = await supabase.rpc('my_clients');
  if (error) throw error;
  return data;
}

/** What clients reported lately, for the list and the notifications. Null as long as the SQL hasn't run. */
export async function fetchSignals(): Promise<ClientSignals[] | null> {
  const { data, error } = await supabase.rpc('client_signals');
  if (error && !isDatabaseBehind(error)) throw error;
  return data ?? null;
}

/** Null when this isn't (or no longer) a client of the user. */
export async function fetchClient(clientId: string): Promise<ClientDetails | null> {
  const [{ data, error }, forms, reports, replies] = await Promise.all([
    supabase.rpc('client_details', { p_client_id: clientId }),
    fetchClientForms(clientId),
    fetchSentReports(clientId),
    fetchSentReplies(clientId),
  ]);
  if (error) throw error;
  const details = data as ClientDetails | null;
  if (!details?.profile) return null;
  return {
    ...details,
    forms: forms ?? undefined,
    reports: reports ?? undefined,
    replies: replies ?? undefined,
    plans: details.plans.map((plan) => ({ ...plan, exercises: plan.exercises.map(toPlanExercise) })),
  };
}

/** For the trainer: sends a new plan to a client, or changes a plan the client has when an id is given. */
export async function saveClientPlan(clientId: string, input: PlanInput, id?: string) {
  const { error } = await supabase.rpc('save_client_plan', {
    p_client_id: clientId,
    p_id: id ?? null,
    p_name: input.name,
    p_description: input.description,
    p_tags: input.tags,
    p_exercises: exerciseRows(input.exercises),
    p_client_choice: input.client_choice ?? false,
  });
  if (error) throw readable(error, 'Het schema kon niet opgeslagen worden. Probeer het opnieuw.');
}

/** For the trainer: hides a plan from the client, or gives it back. The trainer keeps seeing it. */
export async function archiveClientPlan(clientId: string, id: string, archived: boolean) {
  const { error } = await supabase.rpc('archive_client_plan', { p_client_id: clientId, p_id: id, p_archived: archived });
  if (error) {
    throw readable(error, `Het schema kon niet ${archived ? 'gearchiveerd' : 'teruggezet'} worden. Probeer het opnieuw.`);
  }
}

/** For the trainer: deletes a plan of a client for good, for both of them. */
export async function deleteClientPlan(clientId: string, id: string) {
  const { error } = await supabase.rpc('delete_client_plan', { p_client_id: clientId, p_id: id });
  if (error) throw readable(error, 'Het schema kon niet verwijderd worden. Probeer het opnieuw.');
}

export async function unlink(trainerId: string, clientId: string) {
  const { error } = await supabase.rpc('unlink_trainer_client', { p_trainer_id: trainerId, p_client_id: clientId });
  if (error) throw error;
}
