import type { CheckIn, CheckInDraft, Review, ReviewDraft } from '../checkIns/types';
import type { AmountUnit } from '../exercises/amount';
import type { LogType } from '../exercises/types';
import type { ExerciseTarget } from '../plans/targets';
import type { UnitSystem } from '../profile/types';

export type LoggedSet = {
  /** Always kg. null = no extra weight. */
  weight_kg: number | null;
  reps: number | null;
  seconds: number | null;
  /** Only there for a set that is counted in steps. */
  steps?: number | null;
};

/** What the plan asked for an exercise. */
export type LoggedTarget = Pick<ExerciseTarget, 'sets' | 'reps_min' | 'reps_max' | 'reps_per_set' | 'seconds'> &
  // Not there in workouts from before these options.
  Partial<Pick<ExerciseTarget, 'seconds_max' | 'steps'>>;

/** An exercise in a saved workout. The name is a copy, so history survives changes in the library. */
export type LoggedExercise = {
  exercise_id: string;
  name: string;
  log_type: LogType;
  /** Not there in workouts from before these options. */
  tempo?: string | null;
  note?: string | null;
  /** Exercises with the same number were a superset or circuit. */
  block?: number | null;
  /** What the plan asked. Not there without a plan, or in workouts from before it was kept. */
  target?: LoggedTarget | null;
  sets: LoggedSet[];
};

/** A row of public.workouts. */
export type Workout = {
  id: string;
  plan_id: string | null;
  name: string;
  started_at: string;
  finished_at: string;
  exercises: LoggedExercise[];
  /** The answers around the workout; null when skipped. Only asked to who has a trainer. */
  check_in?: CheckIn | null;
  review?: Review | null;
  /** False = no trainer sees this workout. */
  shared_with_trainer?: boolean;
};

export type WorkoutInput = Omit<Workout, 'id'>;

/** A set while training: what the user typed, in their own unit. */
export type DraftSet = {
  weight: string;
  /** Reps, seconds, minutes or steps; see DraftExercise.unit. */
  amount: string;
  done: boolean;
  /** The set as it was saved, when a saved workout is being changed. */
  saved?: LoggedSet;
};

export type DraftExercise = {
  exerciseId: string;
  name: string;
  logType: LogType;
  /** What the amounts are typed in, unless the target says steps or reps; see unitOf(). Workouts started with an older version miss it: reps or seconds. */
  unit?: AmountUnit;
  /** What to aim for. Workouts started with an older version of the app miss it, or some of it. */
  target?: Partial<ExerciseTarget>;
  /** Exercises with the same number are a superset or circuit; see plans/blocks.ts. */
  block?: number | null;
  /** What the plan asked, when a saved workout is being changed: only passed on. */
  planned?: LoggedTarget | null;
  sets: DraftSet[];
};

/** The rest that is going on, after ticking off a set. Times are in milliseconds, so it goes on while the app is closed. */
export type Rest = {
  startedAt: number;
  endsAt: number;
  /** With a rest from-to: from here on the user may go on. endsAt is the longest rest. */
  readyAt?: number;
  /** The whole rest, for the ring. Grows when time is added. */
  total: number;
  /** The set it came after: the exercise, its place in the workout, and the place of the set. */
  exerciseId: string;
  exercise: number;
  set: number;
};

/** The workout that is going on right now. Kept on the device until it is saved. */
export type Draft = {
  planId: string | null;
  name: string;
  startedAt: string;
  units: UnitSystem;
  /**
   * Who has a trainer first gets a check-in, and questions once the sets are done. Missing means training,
   * the only part for everyone else.
   */
  phase?: 'checkIn' | 'training' | 'review';
  checkIn?: CheckInDraft;
  review?: ReviewDraft;
  /** Whether the trainer may see it. Only there once the questions after the workout are open. */
  shared?: boolean;
  /** When the last set was done; answering the questions isn't training time. */
  finishedAt?: string;
  exercises: DraftExercise[];
  /** The exercise the user is doing; missing at the start. */
  at?: { exerciseId: string; exercise: number };
  /** The rest timer; null or missing when the user isn't resting. */
  rest?: Rest | null;
  /** The user made the timer small, so the next ones start small too. */
  restSmall?: boolean;
};
