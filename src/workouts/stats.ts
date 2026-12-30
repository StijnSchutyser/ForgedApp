import { dayNumber, mondayOf, weekOf } from '../lib/weeks';
import type { LoggedExercise, LoggedSet, Workout } from './types';

// Everything the app shows about past workouts is worked out here, from the saved workouts.

type Started = Pick<Workout, 'started_at'>;

export const dayOf = (workout: Started) => dayNumber(new Date(workout.started_at));

/** Seven values, Monday to Sunday of this week: did the user train that day? */
export function trainedDaysThisWeek(workouts: Started[], now = new Date()): boolean[] {
  const today = dayNumber(now);
  const days = new Set(workouts.map(dayOf));
  const monday = today - ((now.getDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, i) => days.has(monday + i));
}

/**
 * Weeks in a row with at least one workout. A week without a workout so far doesn't break the
 * streak until it is over.
 */
export function streakWeeks(workouts: Workout[], now = new Date()): number {
  const weeks = new Set(workouts.map((w) => weekOf(dayOf(w))));
  const thisWeek = weekOf(dayNumber(now));
  let week = weeks.has(thisWeek) ? thisWeek : thisWeek - 1;
  let streak = 0;
  while (weeks.has(week)) {
    streak++;
    week--;
  }
  return streak;
}

/** Total kg moved: weight times reps, over all sets. */
export function volumeKg(workout: Workout): number {
  return workout.exercises
    .flatMap((e) => e.sets)
    .reduce((sum, set) => sum + (set.weight_kg ?? 0) * (set.reps ?? 0), 0);
}

export function setCount(workout: Workout): number {
  return workout.exercises.reduce((sum, e) => sum + e.sets.length, 0);
}

export type WeekVolume = { monday: Date; kg: number };

/** Volume of the last weeks, oldest first; the last one is this week. */
export function volumePerWeek(workouts: Workout[], weeks: number, now = new Date()): WeekVolume[] {
  const kg = new Map<number, number>();
  for (const workout of workouts) {
    const week = weekOf(dayOf(workout));
    kg.set(week, (kg.get(week) ?? 0) + volumeKg(workout));
  }
  const thisWeek = weekOf(dayNumber(now));
  return Array.from({ length: weeks }, (_, i) => {
    const week = thisWeek - weeks + 1 + i;
    return { monday: mondayOf(week), kg: kg.get(week) ?? 0 };
  });
}

/**
 * Reps, steps and time can't be compared. Nor can a walk or hold with a weight and one without: before there was
 * a field for the weight, it was just not written down.
 */
export const sameCount = (a: LoggedSet, b: LoggedSet) =>
  !a.steps === !b.steps && (a.reps === null) === (b.reps === null) && (a.reps !== null || !a.weight_kg === !b.weight_kg);

/** The better of two sets: heavier first, then more reps, then longer or more steps. */
export function isBetter(set: LoggedSet, than: LoggedSet) {
  if (!sameCount(set, than)) return false;
  return (
    (set.weight_kg ?? 0) - (than.weight_kg ?? 0) ||
    (set.reps ?? 0) - (than.reps ?? 0) ||
    (set.seconds ?? 0) - (than.seconds ?? 0) ||
    (set.steps ?? 0) - (than.steps ?? 0)
  ) > 0;
}

export type PersonalRecord = {
  exerciseId: string;
  name: string;
  best: LoggedSet;
  /** When it was set; the first time, when it was equalled later. */
  date: string;
};

/** The best set of every exercise, the most recently trained exercise first. Counts the way it was counted last. */
export function personalRecords(workouts: Workout[]): PersonalRecord[] {
  const records = new Map<string, PersonalRecord>();
  for (const workout of newestFirst(workouts)) {
    for (const { exercise_id, name, sets } of workout.exercises) {
      const set = bestOf(sets);
      if (!set) continue;
      const record = records.get(exercise_id);
      const date = workout.started_at;
      if (!record) records.set(exercise_id, { exerciseId: exercise_id, name, best: set, date });
      // Going back in time: an equal set was done earlier.
      else if (sameCount(record.best, set) && !isBetter(record.best, set)) Object.assign(record, { best: set, date });
    }
  }
  return [...records.values()];
}

/** The records with the most recent one first. */
export const newestRecords = (workouts: Workout[]) =>
  personalRecords(workouts).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

export type NewRecord = { exerciseId: string; name: string; best: LoggedSet; previous: LoggedSet };

/** The best set of a workout. When only some have a weight, the ones without were a warm-up. */
export function bestOf(sets: LoggedSet[]) {
  const weighted = sets.filter((set) => set.weight_kg);
  return (weighted.length ? weighted : sets).reduce<LoggedSet | null>(
    (best, set) => (!best || isBetter(set, best) ? set : best),
    null,
  );
}

/** The exercises that went better than ever in this workout. The first time an exercise is done is no record. */
export function newRecords(workout: Workout, workouts: Workout[]): NewRecord[] {
  const earlier = personalRecords(workouts.filter((w) => Date.parse(w.started_at) < Date.parse(workout.started_at)));
  return personalRecords([workout]).flatMap(({ exerciseId, name, best }) => {
    const previous = earlier.find((record) => record.exerciseId === exerciseId)?.best;
    return previous && isBetter(best, previous) ? [{ exerciseId, name, best, previous }] : [];
  });
}

/** One time the user did an exercise, with the best set of that workout. */
export type ExerciseSession = { workoutId: string; date: string; best: LoggedSet };

/** Every time the user did this exercise, newest first. */
export function exerciseSessions(workouts: Workout[], exerciseId: string): ExerciseSession[] {
  return newestFirst(workouts).flatMap((workout) => {
    const best = bestOf(workout.exercises.filter((e) => e.exercise_id === exerciseId).flatMap((e) => e.sets));
    return best ? [{ workoutId: workout.id, date: workout.started_at, best }] : [];
  });
}

/**
 * The sets of the last time the user did this exercise. With a plan that is the last time in that plan:
 * another one may ask for other reps, and so another weight. Not done in it yet: the last time at all.
 */
export function previousSets(workouts: Workout[], exerciseId: string, planId: string | null = null): LoggedSet[] {
  const sameExercise = (e: LoggedExercise) => e.exercise_id === exerciseId && e.sets.length > 0;
  const newest = newestFirst(workouts);
  const inPlan = planId ? newest.filter((w) => w.plan_id === planId) : [];
  for (const workout of [...inPlan, ...newest]) {
    const found = workout.exercises.find(sameExercise);
    if (found) return found.sets;
  }
  return [];
}

export function newestFirst(workouts: Workout[]) {
  return [...workouts].sort((a, b) => Date.parse(b.started_at) - Date.parse(a.started_at));
}
