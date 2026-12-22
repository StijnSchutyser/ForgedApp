import type { PartKey } from '../plans/types';

/**
 * How a set of the exercise is logged:
 * weight_reps = weight × reps, reps = reps only (own body weight), time = duration.
 */
export type LogType = 'weight_reps' | 'reps' | 'time';

export type ExerciseArea = 'upper' | 'lower' | 'core';

export type Exercise = {
  /** Saved in plans and logged workouts, so never change or reuse it. The name may change. */
  id: string;
  /** Dutch name, as shown in the app. */
  name: string;
  logType: LogType;
  /** The parts of a plan it fits best; the picker shows those first. Any part can hold any exercise. */
  parts: PartKey[];
  /** Mainly trained body area; left out for whole-body exercises. */
  area?: ExerciseArea;
  /** Other names people search for. */
  aliases?: string[];
};
