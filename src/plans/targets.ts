import { timeNumber, type AmountUnit } from '../exercises/amount';
import type { Exercise } from '../exercises/types';
import type { PartKey } from './types';

/** How an exercise should be done, in a plan or a workout. null = left open. */
export type ExerciseTarget = {
  sets: number | null;
  /** Reps per set, or the lowest number of a rep range. */
  reps_min: number | null;
  /** The highest number of a rep range; null for a fixed number of reps. While editing: 0 = not filled in yet. */
  reps_max: number | null;
  /** Pyramid set: the reps of every set, e.g. 12, 10, 8. null for the same reps every set. */
  reps_per_set: number[] | null;
  /** For exercises on time. */
  seconds: number | null;
  /** Rest after every set, or after every round when the exercise is in a block (blocks.ts). */
  rest_seconds: number;
  /** Seconds per phase, "4-2-1-0": lower, hold, lift, hold. While editing a phase can be empty. */
  tempo: string | null;
  note: string | null;
};

export const DEFAULT_REST = 60;
export const NOTE_MAX = 500;
export const REST_MAX_DIGITS = 3;
/** More sets than this don't fit a pyramid. */
const PYRAMID_MAX = 12;

export const NO_TARGET: ExerciseTarget = {
  sets: null,
  reps_min: null,
  reps_max: null,
  reps_per_set: null,
  seconds: null,
  rest_seconds: DEFAULT_REST,
  tempo: null,
  note: null,
};

const SETS = 3;
const REPS = 10;
/** A new rep range runs from the reps to this many more: 8 becomes 8–12. */
const RANGE = 4;
/** Every set of a new pyramid has this many reps less. */
const PYRAMID_STEP = 2;

/** What a new exercise in a plan starts with. The time stays open: 30 seconds or 30 minutes both happen. */
export function defaultTarget(exercise: Exercise | undefined, part: PartKey): ExerciseTarget {
  const once = part === 'warmup' || part === 'cardio' || part === 'cooldown';
  return {
    ...NO_TARGET,
    sets: once ? 1 : SETS,
    reps_min: exercise && exercise.logType !== 'time' ? REPS : null,
  };
}

/** The same reps every set, a rep range, or a pyramid with its own reps for every set. */
export type RepsMode = 'fixed' | 'range' | 'pyramid';

export function repsMode(target: ExerciseTarget): RepsMode {
  if (target.reps_per_set) return 'pyramid';
  return target.reps_max === null ? 'fixed' : 'range';
}

export function withRepsMode(target: ExerciseTarget, mode: RepsMode): ExerciseTarget {
  // Coming from a pyramid, its last and heaviest set says the most about the reps.
  const reps = target.reps_min ?? target.reps_per_set?.at(-1) ?? null;
  const plain = { ...target, reps_min: reps, reps_max: null, reps_per_set: null };
  if (mode === 'fixed') return plain;
  if (mode === 'range') return { ...plain, reps_max: reps ? reps + RANGE : 0 };
  const first = (reps ?? REPS) + PYRAMID_STEP;
  return withSets({ ...plain, reps_min: null, reps_per_set: [first] }, target.sets ?? SETS);
}

/** Changes the number of sets; a pyramid gets as many steps. */
export function withSets(target: ExerciseTarget, sets: number | null): ExerciseTarget {
  if (!target.reps_per_set || !sets) return { ...target, sets };
  const count = Math.min(sets, PYRAMID_MAX);
  const steps = target.reps_per_set.slice(0, count);
  while (steps.length < count) steps.push(Math.max(1, (steps.at(-1) || REPS) - PYRAMID_STEP));
  return { ...target, sets: count, reps_per_set: steps };
}

/** Ready to save: 12–8 becomes 8–12, 8–8 becomes 8, and what is still empty is left out. */
export function tidyTarget(target: ExerciseTarget): ExerciseTarget {
  const [low = null, high = null] = [target.reps_min, target.reps_max].filter((n) => !!n).sort((a, b) => a! - b!);
  const steps = target.reps_per_set?.filter((n) => n > 0) ?? [];
  const phases = target.tempo?.split('-') ?? [];
  return {
    sets: steps.length || target.sets,
    reps_min: low,
    reps_max: high === low ? null : high,
    reps_per_set: steps.length > 0 ? steps : null,
    seconds: target.seconds,
    rest_seconds: target.rest_seconds,
    tempo: phases.some(Boolean) ? phases.map((phase) => phase || '0').join('-') : null,
    note: target.note?.trim() || null,
  };
}

/** The reps or time of one set: "8", "8–12" or "30"; empty when it is left open. */
export function amountText(target: ExerciseTarget, setIndex: number, unit: AmountUnit): string {
  if (target.seconds) return timeNumber(target.seconds, unit);
  if (target.reps_per_set) return String(target.reps_per_set[setIndex] || '');
  if (!target.reps_min) return '';
  return target.reps_max ? `${target.reps_min}–${target.reps_max}` : String(target.reps_min);
}

/** "3 × 8–12 reps", "1 × 30 min", "12 · 10 · 8 reps" or "3 sets"; empty when everything is left open. */
export function targetText(target: ExerciseTarget, amountUnit: AmountUnit): string {
  if (target.reps_per_set) return `${target.reps_per_set.filter(Boolean).join(' · ')} reps`;
  const amount = amountText(target, 0, amountUnit);
  const unit = { reps: 'reps', seconds: 's', minutes: 'min' }[amountUnit];
  if (!amount) return target.sets ? `${target.sets} ${target.sets === 1 ? 'set' : 'sets'}` : '';
  return target.sets ? `${target.sets} × ${amount} ${unit}` : `${amount} ${unit}`;
}

/** "60 s", "2 min" or "geen" */
export function restText(seconds: number): string {
  if (seconds === 0) return 'geen';
  return seconds >= 120 && seconds % 60 === 0 ? `${seconds / 60} min` : `${seconds} s`;
}

/** The options in one line: "Rust 60 s · Piramide · Tempo 4-2-1-0". A block has its own rest. */
export function optionsText(target: ExerciseTarget, inBlock: boolean): string {
  const { tempo } = tidyTarget(target);
  return [
    !inBlock && (target.rest_seconds === 0 ? 'Geen rust' : `Rust ${restText(target.rest_seconds)}`),
    target.reps_per_set && 'Piramide',
    tempo && `Tempo ${tempo}`,
  ]
    .filter(Boolean)
    .join(' · ');
}
