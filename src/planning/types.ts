export const TITLE_MAX = 60;
export const NOTE_MAX = 500;

/** A row of public.trainer_appointments. */
export type Appointment = {
  id: string;
  /** null without a client. */
  client_id: string | null;
  /** What it is about, when there is no client. */
  title: string | null;
  note: string | null;
  starts_at: string;
  ends_at: string;
};

/** What a client sees of an appointment: a row of my_appointments() in Supabase. */
export type MyAppointment = {
  id: string;
  trainer_id: string;
  trainer_name: string | null;
  trainer_avatar_url: string | null;
  starts_at: string;
  ends_at: string;
};

export type AppointmentInput = Omit<Appointment, 'id'>;
