import { amountUnit, parseAmount, takesWeight, timeNumber, type AmountUnit } from '../exercises/amount';
import { toCheckIn, toReview } from '../checkIns/answers';
import type { Exercise, LogType } from '../exercises/types';
import { tidyBlocks } from '../plans/blocks';
import { amountText, NO_TARGET, repsMode, targetUnit, tidyTarget, type ExerciseTarget } from '../plans/targets';
import type { UnitSystem } from '../profile/types';
import { roundTo } from '../onboarding/units';
import { parseWeight, unitLabel, weightNumber } from './format';
import type { Draft, DraftExercise, DraftSet, LoggedExercise, LoggedSet, LoggedTarget, WorkoutInput } from './types';

// The rules for the workout that is going on. No screens and no storage in here.

export const EMPTY_SET: DraftSet = { weight: '', amount: '', done: false };
/** Sets a new exercise starts with when it was never done before. */
const STARTING_SETS = 3;

/** An exercise for the draft: as many empty sets as the plan asks, or else as last time. */
export function newExercise(
  exercise: Exercise,
  previous: LoggedSet[],
  target = NO_TARGET,
  block: number | null = null,
): DraftExercise {
  // Counted in steps or reps last time: go on like that, unless the plan says otherwise.
  const usual = amountUnit(exercise.id);
  const last = target === NO_TARGET && previous.length > 0 ? loggedUnit(previous, usual) : usual;
  const open = { ...target, ...(last === 'steps' ? { steps: 0 } : { reps_min: 0 }) };
  const count = target.sets || previous.length || STARTING_SETS;
  return {
    exerciseId: exercise.id,
    name: exercise.name,
    logType: exercise.logType,
    unit: usual,
    target: last === usual ? target : open,
    block,
    sets: Array.from({ length: count }, () => EMPTY_SET),
  };
}

/** Also works for a workout that was started before some of the options existed. */
export const fullTarget = (target: DraftExercise['target']): ExerciseTarget => ({ ...NO_TARGET, ...target });

export const unitOf = ({ exerciseId, unit, logType, target }: DraftExercise): AmountUnit =>
  targetUnit(exerciseId, fullTarget(target), unit ?? (logType === 'time' ? 'seconds' : 'reps'));

/** Changes what to aim for. Numbers typed as time mean nothing as steps or reps, and the other way round. */
export function withTarget(exercise: DraftExercise, target: ExerciseTarget): DraftExercise {
  const next = { ...exercise, target };
  return unitOf(next) === unitOf(exercise) ? next : { ...next, sets: next.sets.map((set) => ({ ...set, amount: '' })) };
}

/**
 * The numbers for a set, as text for the fields: the weight of last time, and the reps or time
 * from the plan. A range leaves the choice open, so then it is last time's number again.
 */
export function suggestion(
  previous: LoggedSet | undefined,
  units: UnitSystem,
  target: ExerciseTarget,
  setIndex: number,
  unit: AmountUnit,
) {
  const last =
    unit === 'steps'
      ? String(previous?.steps || '')
      : unit === 'reps'
        ? String(previous?.reps || '')
        : previous?.seconds
          ? timeNumber(previous.seconds, unit)
          : '';
  const planned = repsMode(target) === 'range' || target.seconds_max !== null ? '' : amountText(target, setIndex, unit);
  return {
    weight: previous?.weight_kg == null ? '' : weightNumber(previous.weight_kg, units),
    amount: planned || last,
  };
}

/** What the − and + next to a number take off or add: two of the smallest usual plates, a rep, a bit of time. */
export const weightStep = (units: UnitSystem) => (units === 'imperial' ? 5 : 2.5);
export const AMOUNT_STEP: Record<AmountUnit, number> = { reps: 1, seconds: 5, minutes: 1, steps: 5 };

/** The number in a field after − (a step below zero) or +. null = it can't go further that way. */
export function stepNumber(text: string, step: number, min: number, max: number): string | null {
  const now = Number(text.trim().replace(',', '.')) || 0;
  const next = Math.min(max, Math.max(min, roundTo(now + step, 2)));
  return next === now || (step < 0 && next > now) ? null : String(next).replace('.', ',');
}

/** The numbers of a set that still has to be done, "75 kg × 8": what was typed, or else what is suggested. */
export function plannedText(exercise: DraftExercise, setIndex: number, previous: LoggedSet | undefined, units: UnitSystem) {
  const unit = unitOf(exercise);
  const set = exercise.sets[setIndex] ?? EMPTY_SET;
  const target = fullTarget(exercise.target);
  const hint = suggestion(previous, units, target, setIndex, unit);
  // Without a number of last time, a rep range is all there is to say: "8-12".
  const amount = set.amount || hint.amount || amountText(target, setIndex, unit);
  const typed = takesWeight(exercise.exerciseId, exercise.logType) ? set.weight || hint.weight : '';
  const weight = typed && typed !== '0' ? `${typed} ${unitLabel(units)}` : '';
  // "75 kg × 8" says enough for reps.
  const name = { reps: weight ? '' : ' reps', minutes: ' min', seconds: ' s', steps: ' stappen' }[unit];
  return [weight, amount && `${amount}${name}`].filter(Boolean).join(' × ');
}

/** Ticks a set off, taking over the suggested numbers for fields left empty. null = no reps yet. */
export function completeSet(
  set: DraftSet,
  previous: LoggedSet | undefined,
  units: UnitSystem,
  target: ExerciseTarget,
  setIndex: number,
  unit: AmountUnit,
): DraftSet | null {
  const hint = suggestion(previous, units, target, setIndex, unit);
  const filled = { weight: set.weight || hint.weight, amount: set.amount || hint.amount, done: true };
  return isValid(filled, units, unit) ? filled : null;
}

/** Changes a set; one that no longer holds a valid number is no longer done. */
export function editSet(set: DraftSet, change: Partial<DraftSet>, units: UnitSystem, unit: AmountUnit): DraftSet {
  const next = { ...set, ...change };
  return next.done && !isValid(next, units, unit) ? { ...next, done: false } : next;
}

function isValid(set: DraftSet, units: UnitSystem, unit: AmountUnit) {
  return parseAmount(set.amount, unit) !== null && (!set.weight || parseWeight(set.weight, units) !== null);
}

/**
 * The exercises after the picker: chosen ones are added at the end, unticked ones go away.
 * An exercise with finished sets always stays; that only goes away through its own menu.
 */
export function withChosen(current: DraftExercise[], ids: string[], create: (id: string) => DraftExercise[]) {
  const kept = current.filter((e) => ids.includes(e.exerciseId) || e.sets.some((s) => s.done));
  const added = ids.filter((id) => !kept.some((e) => e.exerciseId === id));
  return tidyBlocks([...kept, ...added.flatMap(create)]);
}

export function countSets(draft: Draft) {
  const sets = draft.exercises.flatMap((e) => e.sets);
  return {
    all: sets.length,
    done: sets.filter((s) => s.done).length,
    /** Filled in but not ticked off: these would get lost. */
    open: sets.filter((s) => !s.done && (s.weight || s.amount)).length,
  };
}

/** What the user typed, as it is saved. */
function toLogged(set: DraftSet, exerciseId: string, logType: LogType, units: UnitSystem, unit: AmountUnit): LoggedSet {
  return {
    weight_kg: takesWeight(exerciseId, logType) ? parseWeight(set.weight, units) : null,
    reps: unit === 'reps' ? parseAmount(set.amount, unit) : null,
    seconds: unit === 'seconds' || unit === 'minutes' ? parseAmount(set.amount, unit) : null,
    ...(unit === 'steps' && { steps: parseAmount(set.amount, unit) }),
  };
}

/** A saved set as text for the fields. */
function toFields(set: LoggedSet, units: UnitSystem, unit: AmountUnit) {
  return {
    weight: set.weight_kg === null ? '' : weightNumber(set.weight_kg, units),
    amount: set.steps ? String(set.steps) : set.seconds !== null ? timeNumber(set.seconds, unit) : String(set.reps ?? ''),
  };
}

/** What was asked, to keep with the workout; null when everything was left open. */
function toLoggedTarget(target: ExerciseTarget): LoggedTarget | null {
  const { sets, reps_min, reps_max, reps_per_set, seconds, seconds_max, steps } = target;
  return sets || reps_min || reps_per_set || seconds || steps
    ? { sets, reps_min, reps_max, reps_per_set, seconds, seconds_max, steps }
    : null;
}

/** What saved sets were counted in; `usual` when they are on time, or there are none. */
export function loggedUnit(sets: LoggedSet[], usual: AmountUnit): AmountUnit {
  if (sets.some((set) => set.steps)) return 'steps';
  return sets.some((set) => set.reps !== null) ? 'reps' : usual;
}

/** The exercises of a saved workout, to change them. */
export function toEditable(exercises: LoggedExercise[], units: UnitSystem): DraftExercise[] {
  return exercises.map(({ exercise_id, name, log_type, tempo, note, block, target, sets }) => {
    const unit = loggedUnit(sets, amountUnit(exercise_id, log_type));
    return {
      exerciseId: exercise_id,
      name,
      logType: log_type,
      unit,
      target: { tempo: tempo ?? null, note: note ?? null },
      block: block ?? null,
      planned: target ?? null,
      sets: sets.map((set) => ({ ...toFields(set, units, unit), done: true, saved: set })),
    };
  });
}

/**
 * The changed exercises, ready to save. null when a set misses its reps or time. A set that wasn't
 * touched stays exactly the same: showing it in pounds or minutes rounds it.
 */
export function fromEditable(exercises: DraftExercise[], units: UnitSystem): LoggedExercise[] | null {
  if (exercises.some((e) => e.sets.some((set) => !isValid(set, units, unitOf(e))))) return null;
  return tidyBlocks(
    exercises
      .filter((e) => e.sets.length > 0)
      .map((e) => ({
        exercise_id: e.exerciseId,
        name: e.name,
        log_type: e.logType,
        tempo: e.target?.tempo ?? null,
        note: e.target?.note ?? null,
        block: e.block ?? null,
        target: e.planned ?? null,
        sets: e.sets.map((set) => {
          const before = set.saved && toFields(set.saved, units, unitOf(e));
          return before?.weight === set.weight && before.amount === set.amount
            ? set.saved!
            : toLogged(set, e.exerciseId, e.logType, units, unitOf(e));
        }),
      })),
  );
}

/** The workout to save: only the sets that are ticked off, and the answers for the trainer. */
export function toWorkout(draft: Draft, now = draft.finishedAt ? new Date(draft.finishedAt) : new Date()): WorkoutInput {
  // A phone clock that was set back may never make a workout end before it started.
  const finished = Math.max(now.getTime(), Date.parse(draft.startedAt));
  return {
    plan_id: draft.planId,
    name: draft.name,
    started_at: draft.startedAt,
    finished_at: new Date(finished).toISOString(),
    exercises: tidyBlocks(
      draft.exercises
        .map((exercise) => {
          const { exerciseId, name, logType, target, block, sets } = exercise;
          const asked = tidyTarget(fullTarget(target));
          return {
            exercise_id: exerciseId,
            name,
            log_type: logType,
            tempo: asked.tempo,
            note: asked.note,
            block: block ?? null,
            target: toLoggedTarget(asked),
            sets: sets
              .filter((s) => s.done)
              .map((s) => toLogged(s, exerciseId, logType, draft.units, unitOf(exercise))),
          };
        })
        .filter((e) => e.sets.length > 0),
    ),
    ...(draft.phase === 'review' && {
      check_in: draft.checkIn ? toCheckIn(draft.checkIn) : null,
      review: draft.review ? toReview(draft.review) : null,
      shared_with_trainer: draft.shared ?? true,
    }),
  };
}
