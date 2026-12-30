import { roundTo } from '../onboarding/units';
import { findExercise } from './library';
import type { Exercise, LogType } from './types';

/** What the amount of a set is counted in. Time is always saved in seconds. */
export type AmountUnit = 'reps' | 'seconds' | 'minutes' | 'steps';

export const AMOUNT_LABEL: Record<AmountUnit, string> = {
  reps: 'Reps',
  seconds: 'Seconden',
  minutes: 'Minuten',
  steps: 'Stappen',
};

const MAX_MINUTES = 24 * 60;

/**
 * Steady cardio such as walking goes in minutes; short efforts and holds in seconds. Steps, or reps for
 * an exercise on time, are a choice in the plan: see targetUnit() in plans/targets.ts.
 */
export function amountUnit(exerciseId: string, logType = findExercise(exerciseId)?.logType): AmountUnit {
  if (logType !== 'time') return 'reps';
  return findExercise(exerciseId)?.inMinutes ? 'minutes' : 'seconds';
}

/** What the user can choose to count the exercise in; one unit when there is no choice. */
export function countUnits(exercise: Exercise | undefined): AmountUnit[] {
  if (!exercise) return [];
  return [
    amountUnit(exercise.id),
    ...(exercise.canCountSteps ? ['steps' as const] : []),
    ...(exercise.canCountReps ? ['reps' as const] : []),
  ];
}

/** Whether a set has a weight to fill in. Asks the library too, so it also counts for workouts from before canAddWeight. */
export const takesWeight = (exerciseId: string, logType: LogType) =>
  logType === 'weight_reps' || !!findExercise(exerciseId)?.canAddWeight;

/** Seconds as the number to show: 1800 is "30" minutes, 150 is "2,5". */
export function timeNumber(seconds: number, unit: AmountUnit): string {
  return unit === 'minutes' ? String(roundTo(seconds / 60, 2)).replace('.', ',') : String(seconds);
}

/** "30 min" or "45 s" */
export const timeAmountText = (seconds: number, unit: AmountUnit) =>
  `${timeNumber(seconds, unit)} ${unit === 'minutes' ? 'min' : 's'}`;

/** "40 stappen" */
export const stepsText = (steps: number) => `${steps} ${steps === 1 ? 'stap' : 'stappen'}`;

/** Typed reps, steps, seconds or minutes ("2,5") as a whole number of reps, steps or seconds; null when it isn't above zero. */
export function parseAmount(text: string, unit: AmountUnit): number | null {
  const clean = text.trim().replace(',', '.');
  if (unit !== 'minutes') return /^\d+$/.test(clean) && Number(clean) > 0 ? Number(clean) : null;
  if (!/^\d+\.?\d*$|^\.\d+$/.test(clean) || Number(clean) > MAX_MINUTES) return null;
  return Math.round(Number(clean) * 60) || null;
}
