import type { AmountUnit } from '../exercises/amount';
import type { LogType } from '../exercises/types';
import type { ExerciseTarget } from '../plans/targets';
import type { UnitSystem } from '../profile/types';

export type LoggedSet = {
  /** Always kg. null = no extra weight. */
  weight_kg: number | null;
  reps: number | null;
  seconds: number | null;
};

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
};

export type WorkoutInput = Omit<Workout, 'id'>;

/** A set while training: what the user typed, in their own unit. */
export type DraftSet = {
  weight: string;
  /** Reps, seconds or minutes; see DraftExercise.unit. */
  amount: string;
  done: boolean;
};

export type DraftExercise = {
  exerciseId: string;
  name: string;
  logType: LogType;
  /** What the amounts are typed in. Workouts started with an older version miss it: reps or seconds. */
  unit?: AmountUnit;
  /** What to aim for. Workouts started with an older version of the app miss it, or some of it. */
  target?: Partial<ExerciseTarget>;
  /** Exercises with the same number are a superset or circuit; see plans/blocks.ts. */
  block?: number | null;
  sets: DraftSet[];
};

/** The workout that is going on right now. Kept on the device until it is saved. */
export type Draft = {
  planId: string | null;
  name: string;
  startedAt: string;
  units: UnitSystem;
  exercises: DraftExercise[];
};
