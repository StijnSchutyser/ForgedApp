import { dayNumber, mondayOf, weekOf } from '../lib/weeks';
import type { LoggedExercise, LoggedSet, Workout } from './types';

// Everything the app shows about past workouts is worked out here, from the saved workouts.

type Started = Pick<Workout, 'started_at'>;

const dayOf = (workout: Started) => dayNumber(new Date(workout.started_at));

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

/** The better of two sets: heavier first, then more reps, then longer. */
function isBetter(set: LoggedSet, than: LoggedSet) {
  return (
    (set.weight_kg ?? 0) - (than.weight_kg ?? 0) ||
    (set.reps ?? 0) - (than.reps ?? 0) ||
    (set.seconds ?? 0) - (than.seconds ?? 0)
  ) > 0;
}

export type PersonalRecord = { exerciseId: string; name: string; best: LoggedSet };

/** The best set of every exercise, the most recently trained exercise first. */
export function personalRecords(workouts: Workout[]): PersonalRecord[] {
  const records = new Map<string, PersonalRecord>();
  for (const workout of newestFirst(workouts)) {
    for (const { exercise_id, name, sets } of workout.exercises) {
      for (const set of sets) {
        const record = records.get(exercise_id);
        if (!record) records.set(exercise_id, { exerciseId: exercise_id, name, best: set });
        else if (isBetter(set, record.best)) record.best = set;
      }
    }
  }
  return [...records.values()];
}

/** The sets of the last time the user did this exercise. */
export function previousSets(workouts: Workout[], exerciseId: string): LoggedSet[] {
  const sameExercise = (e: LoggedExercise) => e.exercise_id === exerciseId && e.sets.length > 0;
  for (const workout of newestFirst(workouts)) {
    const found = workout.exercises.find(sameExercise);
    if (found) return found.sets;
  }
  return [];
}

export function newestFirst(workouts: Workout[]) {
  return [...workouts].sort((a, b) => Date.parse(b.started_at) - Date.parse(a.started_at));
}
