import type { LogType } from '../exercises/types';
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
  /** Reps, or seconds for an exercise on time. */
  amount: string;
  done: boolean;
};

export type DraftExercise = {
  exerciseId: string;
  name: string;
  logType: LogType;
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
