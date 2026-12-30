import type { PartKey } from '../plans/types';

/**
 * How a set of the exercise is logged:
 * weight_reps = weight × reps, reps = reps only (own body weight), time = duration.
 */
export type LogType = 'weight_reps' | 'reps' | 'time';

export type ExerciseArea = 'upper' | 'lower' | 'core';

export type GroupKey =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'core'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'fullbody'
  | 'cardio'
  | 'balance'
  | 'skill'
  | 'mobility';

export type EquipmentKey =
  | 'none'
  | 'barbell'
  | 'dumbbell'
  | 'kettlebell'
  | 'machine'
  | 'cable'
  | 'band'
  | 'bar'
  | 'other';

export type Exercise = {
  /** Saved in plans and logged workouts, so never change or reuse it. The name may change. */
  id: string;
  /** Name as shown in the app: Dutch, or English where gyms use the English name. */
  name: string;
  logType: LogType;
  /** On time, and long enough to count in minutes instead of seconds. */
  inMinutes?: boolean;
  /** On time, but a plan can also ask for a number of steps. */
  canCountSteps?: boolean;
  /** On time, but a plan can also ask for a number of reps. */
  canCountReps?: boolean;
  /** Counted in time, steps or reps, but with a weight that belongs in the log: a farmer's walk, a back extension. */
  canAddWeight?: boolean;
  /** The one group it is listed under: the muscle it trains most, or a kind such as cardio. */
  group: GroupKey;
  equipment: EquipmentKey;
  /** The parts of a plan it fits best; the picker shows those first. Any part can hold any exercise. */
  parts: PartKey[];
  /** Mainly trained body area; left out for whole-body exercises. */
  area?: ExerciseArea;
  /** Other names people search for. */
  aliases?: string[];
};

/** How the library writes an exercise. Parts and area come from the group (groups.ts); an exercise only names them when it differs. */
export type Entry = Omit<Exercise, 'group' | 'parts'> & { parts?: Exercise['parts'] };
