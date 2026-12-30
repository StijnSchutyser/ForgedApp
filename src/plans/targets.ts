import { amountUnit, timeNumber, type AmountUnit } from '../exercises/amount';
import type { Exercise } from '../exercises/types';
import type { PartKey } from './types';

/** How an exercise should be done, in a plan or a workout. null = left open. */
export type ExerciseTarget = {
  sets: number | null;
  /** Reps per set, or the lowest number of a rep range. While editing: 0 = not filled in yet. */
  reps_min: number | null;
  /** The highest number of a rep range; null for a fixed number of reps. While editing: 0 = not filled in yet. */
  reps_max: number | null;
  /** Pyramid set: the reps of every set, e.g. 12, 10, 8. null for the same reps every set. */
  reps_per_set: number[] | null;
  /** For exercises on time: the time, or the shortest one of a range. */
  seconds: number | null;
  /** The longest time of a range; null for a fixed time. While editing: 0 = not filled in yet. */
  seconds_max: number | null;
  /** Counted in steps instead of time; 0 = the number is left open. null = not in steps. */
  steps: number | null;
  /**
   * Rest after every set, or after every round when the exercise is in a block (blocks.ts). The shortest
   * rest when there is a range.
   */
  rest_seconds: number;
  /** The longest rest of a range; null for a fixed rest. While editing: 0 = not filled in yet. */
  rest_max_seconds: number | null;
  /** Seconds per phase, "4-2-1-0": lower, hold, lift, hold. While editing a phase can be empty. */
  tempo: string | null;
  note: string | null;
};

export type RestTarget = Pick<ExerciseTarget, 'rest_seconds' | 'rest_max_seconds'>;

export const DEFAULT_REST = 60;
export const NOTE_MAX = 500;
export const REST_MAX_DIGITS = 3;
export const REST_MAX = 999;
/** More sets than this don't fit a pyramid. */
const PYRAMID_MAX = 12;

export const NO_TARGET: ExerciseTarget = {
  sets: null,
  reps_min: null,
  reps_max: null,
  reps_per_set: null,
  seconds: null,
  seconds_max: null,
  steps: null,
  rest_seconds: DEFAULT_REST,
  rest_max_seconds: null,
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
  const first = (reps || REPS) + PYRAMID_STEP;
  return withSets({ ...plain, reps_min: null, reps_per_set: [first] }, target.sets ?? SETS);
}

/** A new time range is this much longer: 5 becomes 5–10 minutes, 30 becomes 30–45 seconds. */
const TIME_RANGE = { minutes: 5 * 60, seconds: 15 };

/** A fixed time, or from one time to another. */
export function withTimeRange(target: ExerciseTarget, range: boolean, unit: AmountUnit): ExerciseTarget {
  if (!range) return { ...target, seconds_max: null };
  const longer = TIME_RANGE[unit === 'minutes' ? 'minutes' : 'seconds'];
  return { ...target, seconds_max: target.seconds ? target.seconds + longer : 0 };
}

/** Counts the sets of an exercise on time in steps or reps, or in time again. */
export function withUnit(target: ExerciseTarget, unit: AmountUnit): ExerciseTarget {
  return {
    ...target,
    seconds: null,
    seconds_max: null,
    steps: unit === 'steps' ? 0 : null,
    reps_min: unit === 'reps' ? REPS : null,
    reps_max: null,
    reps_per_set: null,
    // Only reps have a tempo.
    tempo: unit === 'reps' ? target.tempo : null,
  };
}

/** What the sets are counted in. `usual` is what the exercise is counted in when the plan doesn't ask for steps or reps. */
export function targetUnit(exerciseId: string, target: ExerciseTarget, usual = amountUnit(exerciseId)): AmountUnit {
  if (target.steps !== null) return 'steps';
  return target.reps_min !== null || target.reps_max !== null || target.reps_per_set ? 'reps' : usual;
}

/** Changes the number of sets; a pyramid gets as many steps. */
export function withSets(target: ExerciseTarget, sets: number | null): ExerciseTarget {
  if (!target.reps_per_set || !sets) return { ...target, sets };
  const count = Math.min(sets, PYRAMID_MAX);
  const steps = target.reps_per_set.slice(0, count);
  while (steps.length < count) steps.push(Math.max(1, (steps.at(-1) || REPS) - PYRAMID_STEP));
  return { ...target, sets: count, reps_per_set: steps };
}

/** The two ends of a range in order. 12–8 becomes 8–12, 8–8 becomes 8, and what is still empty is left out. */
function tidyRange(from: number | null, to: number | null): [number | null, number | null] {
  const [low = null, high = null] = [from, to].filter((n) => !!n).sort((a, b) => a! - b!);
  return [low, high === low ? null : high];
}

export function tidyRest({ rest_seconds, rest_max_seconds }: RestTarget): RestTarget {
  const [low, high] = tidyRange(rest_seconds, rest_max_seconds);
  return { rest_seconds: low ?? 0, rest_max_seconds: high };
}

/** Ready to save. */
export function tidyTarget(target: ExerciseTarget): ExerciseTarget {
  const [reps_min, reps_max] = tidyRange(target.reps_min, target.reps_max);
  const [seconds, seconds_max] = tidyRange(target.seconds, target.seconds_max);
  const steps = target.reps_per_set?.filter((n) => n > 0) ?? [];
  const phases = target.tempo?.split('-') ?? [];
  return {
    sets: steps.length || target.sets,
    reps_min,
    reps_max,
    reps_per_set: steps.length > 0 ? steps : null,
    seconds,
    seconds_max,
    steps: target.steps,
    ...tidyRest(target),
    tempo: phases.some(Boolean) ? phases.map((phase) => phase || '0').join('-') : null,
    note: target.note?.trim() || null,
  };
}

/** Ready to save in a plan. An exercise on time that counts in reps needs a number, or it would be on time again. */
export function plannedTarget(exerciseId: string, target: ExerciseTarget): ExerciseTarget {
  const tidy = tidyTarget(target);
  const lost = targetUnit(exerciseId, target) !== targetUnit(exerciseId, tidy);
  return lost ? { ...tidy, reps_min: REPS } : tidy;
}

/** The reps, time or steps of one set: "8", "8–12" or "30"; empty when it is left open. */
export function amountText(target: ExerciseTarget, setIndex: number, unit: AmountUnit): string {
  if (target.steps !== null) return String(target.steps || '');
  if (target.seconds) {
    const longest = target.seconds_max ? `–${timeNumber(target.seconds_max, unit)}` : '';
    return `${timeNumber(target.seconds, unit)}${longest}`;
  }
  if (target.reps_per_set) return String(target.reps_per_set[setIndex] || '');
  if (!target.reps_min) return '';
  return target.reps_max ? `${target.reps_min}–${target.reps_max}` : String(target.reps_min);
}

/** "3 × 8–12 reps", "1 × 5–10 min", "3 × 40 stappen", "12 · 10 · 8 reps" or "3 sets"; empty when everything is left open. */
export function targetText(target: ExerciseTarget, unit: AmountUnit): string {
  if (target.reps_per_set) return `${target.reps_per_set.filter(Boolean).join(' · ')} reps`;
  const amount = amountText(target, 0, unit);
  const label = { reps: 'reps', seconds: 's', minutes: 'min', steps: 'stappen' }[unit];
  if (!amount) return target.sets ? `${target.sets} ${target.sets === 1 ? 'set' : 'sets'}` : '';
  return target.sets ? `${target.sets} × ${amount} ${label}` : `${amount} ${label}`;
}

/** "60 s", "2 min", "1–3 min" or "geen" */
export function restText(rest: RestTarget): string {
  const { rest_seconds: seconds, rest_max_seconds: longest } = tidyRest(rest);
  if (longest) {
    // Halves of a minute are still easy to read: "1,5–3 min".
    const minutes = longest > 60 && seconds % 30 === 0 && longest % 30 === 0;
    const number = (n: number) => timeNumber(n, minutes ? 'minutes' : 'seconds');
    return `${number(seconds)}–${number(longest)} ${minutes ? 'min' : 's'}`;
  }
  if (seconds === 0) return 'geen';
  return seconds >= 120 && seconds % 60 === 0 ? `${seconds / 60} min` : `${seconds} s`;
}

/** The options in one line: "Rust 60 s · Piramide · Tempo 4-2-1-0". A block has its own rest. */
export function optionsText(target: ExerciseTarget, inBlock: boolean): string {
  const { tempo } = tidyTarget(target);
  return [
    !inBlock && (restText(target) === 'geen' ? 'Geen rust' : `Rust ${restText(target)}`),
    target.reps_per_set && 'Piramide',
    tempo && `Tempo ${tempo}`,
  ]
    .filter(Boolean)
    .join(' · ');
}
