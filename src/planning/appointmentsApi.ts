import { NOT_NOW } from '../lib/errors';
import { isDatabaseBehind, supabase } from '../lib/supabase';
import type { Appointment, AppointmentInput, MyAppointment } from './types';

const TABLE = 'trainer_appointments';
const COLUMNS = 'id, client_id, title, note, starts_at, ends_at';

// Row level security: a trainer only ever gets their own appointments.

/** Everything that starts in this period, earliest first. */
export async function fetchAppointments(from: Date, until: Date): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select(COLUMNS)
    .gte('starts_at', from.toISOString())
    .lt('starts_at', until.toISOString())
    .order('starts_at');
  if (error) {
    isDatabaseBehind(error);
    throw error;
  }
  return data;
}

/** null when it doesn't exist (any more). */
export async function fetchAppointment(id: string): Promise<Appointment | null> {
  const { data, error } = await supabase.from(TABLE).select(COLUMNS).eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

/** Makes an appointment, or changes the one with this id. */
export async function saveAppointment(input: AppointmentInput, id?: string): Promise<Appointment> {
  const query = id ? supabase.from(TABLE).update(input).eq('id', id) : supabase.from(TABLE).insert(input);
  const { data, error } = await query.select(COLUMNS).maybeSingle();
  if (error) {
    if (isDatabaseBehind(error)) throw new Error(NOT_NOW);
    throw new Error(
      error.message === 'not_linked'
        ? 'Deze klant is niet meer met je gekoppeld. Kies een andere klant.'
        : 'De afspraak kon niet opgeslagen worden. Controleer je internetverbinding en probeer het opnieuw.',
    );
  }
  if (!data) throw new Error('Deze afspraak bestaat niet meer.');
  return data;
}

export async function deleteAppointment(id: string) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw error;
}

/** For the client: what is still to come, earliest first. Empty as long as the SQL hasn't run. */
export async function fetchMyAppointments(): Promise<MyAppointment[]> {
  const { data, error } = await supabase.rpc('my_appointments');
  if (error && !isDatabaseBehind(error)) throw error;
  return data ?? [];
}
