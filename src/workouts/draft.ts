import type { Exercise } from '../exercises/types';
import type { UnitSystem } from '../profile/types';
import { parseAmount, parseWeight, weightNumber } from './format';
import type { Draft, DraftExercise, DraftSet, LoggedSet, WorkoutInput } from './types';

// The rules for the workout that is going on. No screens and no storage in here.

export const EMPTY_SET: DraftSet = { weight: '', amount: '', done: false };
/** Sets a new exercise starts with when it was never done before. */
const STARTING_SETS = 3;

/** An exercise for the draft: as many empty sets as last time. */
export function newExercise(exercise: Exercise, previous: LoggedSet[]): DraftExercise {
  const count = previous.length || STARTING_SETS;
  return {
    exerciseId: exercise.id,
    name: exercise.name,
    logType: exercise.logType,
    sets: Array.from({ length: count }, () => EMPTY_SET),
  };
}

/** What a set had last time, as text for the fields. */
export function suggestion(previous: LoggedSet | undefined, units: UnitSystem) {
  if (!previous) return { weight: '', amount: '' };
  return {
    weight: previous.weight_kg === null ? '' : weightNumber(previous.weight_kg, units),
    amount: String(previous.seconds ?? previous.reps ?? ''),
  };
}

/** Ticks a set off, taking over last time's numbers for fields left empty. null = no reps yet. */
export function completeSet(set: DraftSet, previous: LoggedSet | undefined, units: UnitSystem): DraftSet | null {
  const last = suggestion(previous, units);
  const filled = { weight: set.weight || last.weight, amount: set.amount || last.amount, done: true };
  return isValid(filled, units) ? filled : null;
}

/** Changes a set; one that no longer holds a valid number is no longer done. */
export function editSet(set: DraftSet, change: Partial<DraftSet>, units: UnitSystem): DraftSet {
  const next = { ...set, ...change };
  return next.done && !isValid(next, units) ? { ...next, done: false } : next;
}

function isValid(set: DraftSet, units: UnitSystem) {
  return parseAmount(set.amount) !== null && (!set.weight || parseWeight(set.weight, units) !== null);
}

/**
 * The exercises after the picker: chosen ones are added at the end, unticked ones go away.
 * An exercise with finished sets always stays; that only goes away through its own menu.
 */
export function withChosen(current: DraftExercise[], ids: string[], create: (id: string) => DraftExercise[]) {
  const kept = current.filter((e) => ids.includes(e.exerciseId) || e.sets.some((s) => s.done));
  const added = ids.filter((id) => !kept.some((e) => e.exerciseId === id));
  return [...kept, ...added.flatMap(create)];
}

export function countSets(draft: Draft) {
  const sets = draft.exercises.flatMap((e) => e.sets);
  return {
    done: sets.filter((s) => s.done).length,
    /** Filled in but not ticked off: these would get lost. */
    open: sets.filter((s) => !s.done && (s.weight || s.amount)).length,
  };
}

/** The workout to save: only the sets that are ticked off. */
export function toWorkout(draft: Draft, now = new Date()): WorkoutInput {
  // A phone clock that was set back may never make a workout end before it started.
  const finished = Math.max(now.getTime(), Date.parse(draft.startedAt));
  return {
    plan_id: draft.planId,
    name: draft.name,
    started_at: draft.startedAt,
    finished_at: new Date(finished).toISOString(),
    exercises: draft.exercises
      .map(({ exerciseId, name, logType, sets }) => ({
        exercise_id: exerciseId,
        name,
        log_type: logType,
        sets: sets
          .filter((s) => s.done)
          .map((s) => ({
            weight_kg: logType === 'weight_reps' ? parseWeight(s.weight, draft.units) : null,
            reps: logType === 'time' ? null : parseAmount(s.amount),
            seconds: logType === 'time' ? parseAmount(s.amount) : null,
          })),
      }))
      .filter((e) => e.sets.length > 0),
  };
}
