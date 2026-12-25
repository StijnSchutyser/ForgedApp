import type { SubmittedForm } from '../forms/formsApi';
import { parqYesCount } from '../forms/parqAdvice';
import { painOf, remarksOf } from '../progress/feel';
import type { Workout } from '../workouts/types';

// What a client passed on that their trainer has to see soon: pain, a remark, a yes on the PAR-Q.

/** How long it stays on the page of the client. The same in client_signals() in Supabase. */
const DAYS = 14;

export type Answered = Pick<Workout, 'id' | 'started_at' | 'check_in' | 'review'>;

/** What client_signals() in Supabase says about one client. */
export type ClientSignals = {
  client_id: string;
  first_name: string | null;
  last_name: string | null;
  /** Newest first. */
  workouts: Answered[];
  parq: Pick<SubmittedForm, 'answers' | 'submitted_at'> | null;
};

export type Signal = {
  /** Different again when a client sends the PAR-Q once more. */
  id: string;
  kind: 'pain' | 'remark' | 'parq';
};

/** The signals in what a client sent, for the list and the notifications. */
export function signalsOf({ workouts, parq }: Pick<ClientSignals, 'workouts' | 'parq'>, now = Date.now()): Signal[] {
  const recent = recentWorkouts(workouts, now);
  return [
    ...painOf(recent).map(({ workoutId }) => ({ id: `pain:${workoutId}`, kind: 'pain' as const })),
    ...remarksOf(recent).map(({ workoutId }) => ({ id: `remark:${workoutId}`, kind: 'remark' as const })),
    // Read as a date: the database writes the same moment in more than one way.
    ...(parq && parqYesCount(parq.answers) > 0
      ? [{ id: `parq:${Date.parse(parq.submitted_at)}`, kind: 'parq' as const }]
      : []),
  ];
}

export const recentWorkouts = <T extends Answered>(workouts: T[], now = Date.now()) =>
  workouts.filter(({ started_at }) => now - Date.parse(started_at) < DAYS * 86_400_000);

const TEXTS: Record<Signal['kind'], string> = { pain: 'Pijn gemeld', remark: 'opmerking voor jou', parq: 'ja op de PAR-Q' };

/** "Pijn gemeld, opmerking voor jou" */
export function signalsText(signals: Signal[]) {
  const texts = (['pain', 'remark', 'parq'] as const).filter((kind) => signals.some((s) => s.kind === kind)).map((kind) => TEXTS[kind]);
  const text = texts.join(', ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const keyOf = (trainerId: string) => `forged.seenSignals.${trainerId}`;

/** The signals the trainer saw on this device, by client. */
export function readSeen(trainerId: string): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(keyOf(trainerId)) ?? '{}');
  } catch {
    return {};
  }
}

export function keepSeen(trainerId: string, seen: Record<string, string[]>) {
  localStorage.setItem(keyOf(trainerId), JSON.stringify(seen));
}
