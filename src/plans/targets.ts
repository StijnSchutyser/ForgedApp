import type { Exercise } from '../exercises/types';
import type { PartKey } from './types';

/** What a plan asks for an exercise. null = left open. */
export type ExerciseTarget = {
  sets: number | null;
  /** Reps per set, or the lowest number of a rep range. */
  reps_min: number | null;
  /** The highest number of a rep range; null for a fixed number of reps. */
  reps_max: number | null;
  /** For exercises on time. */
  seconds: number | null;
};

export const NO_TARGET: ExerciseTarget = { sets: null, reps_min: null, reps_max: null, seconds: null };

const SETS = 3;
const REPS = 10;
/** A new rep range runs from the reps to this many more: 8 becomes 8–12. */
const RANGE = 4;

/** What a new exercise in a plan starts with. The time stays open: 30 seconds or 30 minutes both happen. */
export function defaultTarget(exercise: Exercise | undefined, part: PartKey): ExerciseTarget {
  const once = part === 'warmup' || part === 'cardio' || part === 'cooldown';
  return {
    ...NO_TARGET,
    sets: once ? 1 : SETS,
    reps_min: exercise && exercise.logType !== 'time' ? REPS : null,
  };
}

/** Switches between a fixed number of reps and a rep range. */
export function withRange(target: ExerciseTarget, range: boolean): ExerciseTarget {
  return { ...target, reps_max: range && target.reps_min ? target.reps_min + RANGE : null };
}

/** Ready to save: 12–8 becomes 8–12, 8–8 becomes 8, and a range with one number is a fixed number. */
export function tidyTarget({ sets, reps_min, reps_max, seconds }: ExerciseTarget): ExerciseTarget {
  const reps = [reps_min, reps_max].filter((n) => n !== null).sort((a, b) => a - b);
  const [low = null, high = null] = reps;
  return { sets, reps_min: low, reps_max: high === low ? null : high, seconds };
}

/** "8", "8–12" or "30"; empty when the plan leaves it open. */
export function amountText(target: ExerciseTarget | undefined): string {
  if (!target) return '';
  if (target.seconds) return String(target.seconds);
  if (!target.reps_min) return '';
  return target.reps_max ? `${target.reps_min}–${target.reps_max}` : String(target.reps_min);
}

/** "3 × 8–12 reps", "3 × 30 s" or "3 sets"; empty when the plan leaves everything open. */
export function targetText(target: ExerciseTarget | undefined): string {
  if (!target) return '';
  const amount = amountText(target);
  const unit = target.seconds ? 's' : 'reps';
  if (!amount) return target.sets ? `${target.sets} ${target.sets === 1 ? 'set' : 'sets'}` : '';
  return target.sets ? `${target.sets} × ${amount} ${unit}` : `${amount} ${unit}`;
}
