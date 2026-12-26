import { groupBlocks, type Placed } from '../plans/blocks';
import { tidyRest } from '../plans/targets';
import { fullTarget } from '../workouts/draft';
import type { Draft, DraftExercise, DraftSet, Rest } from '../workouts/types';

// The rules for the rest between sets. No screens and no storage in here.

/** What the buttons take off or add. */
export const REST_STEP = 30;
/** How long "Tijd voor je volgende set" stays before the timer goes away by itself. */
export const REST_DONE_MS = 4000;

export type NextSet = {
  name: string;
  number: number;
  count: number;
  /** Where it is: the place of the exercise in the workout, and of the set in the exercise. */
  exercise: number;
  set: number;
};

/** An exercise with its place in the workout. */
export type Place = Pick<Rest, 'exerciseId' | 'exercise'>;

const sameNumbers = (a: DraftSet, b: DraftSet) => a.weight === b.weight && a.amount === b.amount;

/** The exercises that are done together with this one: its superset or circuit, or only itself. */
function groupOf(exercises: DraftExercise[], index: number) {
  return groupBlocks(exercises).find((group) => group.some((placed) => placed.index === index)) ?? [];
}

/** The first set that isn't done yet. In a block that goes round by round. */
function openSet(group: Placed<DraftExercise>[]): NextSet | null {
  const rounds = Math.max(0, ...group.map(({ item }) => item.sets.length));
  for (let round = 0; round < rounds; round++) {
    const placed = group.find(({ item }) => item.sets[round] && !item.sets[round].done);
    if (placed) {
      const { item, index } = placed;
      return { name: item.name, number: round + 1, count: item.sets.length, exercise: index, set: round };
    }
  }
  return null;
}

/** The set to do now: goes on where the user is, or was the last time. null = all done. */
export const currentSet = (draft: Draft) => nextSet(draft.exercises, draft.at ?? { exerciseId: '', exercise: 0 });

/** The set that comes after the rest: in the same exercise or block, else in what follows. null = all done. */
export function nextSet(exercises: DraftExercise[], rest: Place): NextSet | null {
  const groups = groupBlocks(exercises);
  // Exercises can be added or removed while resting, so the place alone isn't enough.
  const place =
    exercises[rest.exercise]?.exerciseId === rest.exerciseId
      ? rest.exercise
      : exercises.findIndex((e) => e.exerciseId === rest.exerciseId);
  const start = Math.max(0, groups.findIndex((group) => group.some(({ index }) => index === place)));
  for (const group of [...groups.slice(start), ...groups.slice(0, start)]) {
    const next = openSet(group);
    if (next) return next;
  }
  return null;
}

/** The rest that starts after ticking a set off; null when there is nothing to rest for. */
function restAfter(exercises: DraftExercise[], exercise: number, set: number, now: number): Rest | null {
  const group = groupOf(exercises, exercise);
  // In a superset or circuit the rest comes after the round, not after every exercise.
  if (group.some(({ item }) => item.sets[set] && !item.sets[set].done)) return null;
  const { exerciseId, target } = exercises[exercise];
  const { rest_seconds, rest_max_seconds } = tidyRest(fullTarget(target));
  const total = (rest_max_seconds ?? rest_seconds) * 1000;
  if (total <= 0 || !nextSet(exercises, { exerciseId, exercise })) return null;
  const readyAt = rest_max_seconds ? now + rest_seconds * 1000 : undefined;
  return { startedAt: now, endsAt: now + total, readyAt, total, exerciseId, exercise, set };
}

/** Changes one exercise of the workout, and starts or stops the rest when a set is ticked on or off. */
export function changeExercise(draft: Draft, index: number, next: DraftExercise, now = Date.now()): Draft {
  const before = draft.exercises[index]?.sets ?? [];
  const exercises = draft.exercises.map((e, i) => (i === index ? next : e));
  // Ticking a set off, or adding one, shows which exercise the user is doing.
  const works = next.sets.length > before.length || next.sets.some((set, i) => set.done && !before[i]?.done);
  const at = works ? { exerciseId: next.exerciseId, exercise: index } : draft.at;
  const changed = { ...draft, exercises, at };
  const { rest } = draft;
  const isFrom = (set: number) =>
    !!rest && rest.exerciseId === next.exerciseId && rest.exercise === index && rest.set === set;

  const ticked = next.sets.findIndex((set, i) => set.done && before[i] && !before[i].done);
  if (ticked >= 0) {
    // Corrected the set they are resting from and ticked it again: the rest just goes on.
    if (rest && isFrom(ticked) && rest.endsAt > now) return changed;
    return { ...changed, rest: restAfter(exercises, index, ticked, now) };
  }
  // Emptying a field also unticks a set, but then they are only correcting a number.
  const unticked = before.findIndex((set, i) => set.done && next.sets[i]?.done === false && sameNumbers(set, next.sets[i]));
  return unticked >= 0 && isFrom(unticked) ? { ...changed, rest: null } : changed;
}

/** Moves the end of the rest; null when that leaves no time. Once it is over, this starts a new one from now. */
export function moveRest(rest: Rest, endsAt: number, now = Date.now()): Rest | null {
  if (endsAt <= now) return null;
  const left = endsAt - now;
  return { ...rest, endsAt, total: rest.endsAt > now ? Math.max(rest.total, left) : left };
}

/** Adds seconds, or takes them off. Once the rest is over, adding starts a short new one from now. */
export function addToRest(rest: Rest, seconds: number, now = Date.now()): Rest | null {
  return moveRest(rest, Math.max(rest.endsAt, now) + seconds * 1000, now);
}

/** With a rest from-to: whole seconds until the user may go on. 0 = they may, null = there is no range. */
export function secondsToReady({ readyAt, endsAt }: Rest, secondsLeft: number): number | null {
  return readyAt === undefined ? null : Math.max(0, Math.ceil(secondsLeft - (endsAt - readyAt) / 1000));
}

/** "1:28" */
export function clockText(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** "Set 2 van 3" */
export const setNumberText = ({ number, count }: NextSet) => `Set ${number} van ${count}`;
