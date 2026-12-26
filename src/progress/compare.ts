import { dayNumber, isoDay } from '../lib/weeks';
import { bestOf, dayOf, isBetter, newestFirst, sameCount, volumeKg } from '../workouts/stats';
import type { LoggedSet, Workout } from '../workouts/types';

// "Toen en nu": the last four weeks of someone next to four weeks from before. No screens in here.
// A sent report keeps a Comparison as it was (public.client_reports), so never change what a key means.

/** What the last four weeks are put next to: the four weeks before, those of three months back, or the first four. */
export type Against = 'month' | 'quarter' | 'start';

export type Period = {
  /** First and last day, as "2026-12-25". */
  from: string;
  to: string;
  workouts: number;
  volume_kg: number;
};

export type ComparedExercise = { exercise_id: string; name: string; then: LoggedSet; now: LoggedSet };

export type Comparison = {
  against: Against;
  then: Period;
  now: Period;
  /** Done in both periods, with the best set of each; the most recently trained first. */
  exercises: ComparedExercise[];
  /** Names of exercises that are only in the last four weeks. */
  added: string[];
};

export const PERIOD_WEEKS = 4;
const PERIOD_DAYS = PERIOD_WEEKS * 7;
const QUARTER_DAYS = 12 * 7;

/** First day of the earlier period, or null when it would run into the last four weeks. */
function startOf(against: Against, today: number, firstDay: number): number | null {
  const now = today - PERIOD_DAYS + 1;
  if (against === 'month') return now - PERIOD_DAYS;
  if (against === 'quarter') return now - QUARTER_DAYS;
  return firstDay + PERIOD_DAYS <= now ? firstDay : null;
}

function bestSets(workouts: Workout[]) {
  const best = new Map<string, { name: string; set: LoggedSet }>();
  for (const { exercise_id, name, sets } of workouts.flatMap((w) => w.exercises)) {
    const set = bestOf(sets);
    const before = best.get(exercise_id);
    if (!set) continue;
    // Newest first, so the first name is the current one.
    if (!before) best.set(exercise_id, { name, set });
    else if (isBetter(set, before.set)) before.set = set;
  }
  return best;
}

/** Null when there is no workout in one of the two periods. */
export function compare(workouts: Workout[], against: Against, now = new Date()): Comparison | null {
  if (workouts.length === 0) return null;
  const sorted = newestFirst(workouts);
  const today = dayNumber(now);
  const start = startOf(against, today, dayOf(sorted[sorted.length - 1]));
  if (start === null) return null;

  const during = (from: number) =>
    sorted.filter((w) => {
      const day = dayOf(w);
      return day >= from && day < from + PERIOD_DAYS;
    });
  const nowStart = today - PERIOD_DAYS + 1;
  const earlier = during(start);
  const recent = during(nowStart);
  if (!earlier.length || !recent.length) return null;

  const period = (from: number, list: Workout[]): Period => ({
    from: isoDay(from),
    to: isoDay(from + PERIOD_DAYS - 1),
    workouts: list.length,
    volume_kg: list.reduce((sum, w) => sum + volumeKg(w), 0),
  });

  const before = bestSets(earlier);
  const exercises: ComparedExercise[] = [];
  const added: string[] = [];
  for (const [exercise_id, { name, set }] of bestSets(recent)) {
    const then = before.get(exercise_id)?.set;
    if (!then) added.push(name);
    else if (sameCount(then, set)) exercises.push({ exercise_id, name, then, now: set });
  }
  return { against, then: period(start, earlier), now: period(nowStart, recent), exercises, added };
}

/** Every comparison there are workouts for, from close by to far back. */
export function comparisons(workouts: Workout[], now = new Date()): Comparison[] {
  return (['month', 'quarter', 'start'] as const).flatMap((against) => compare(workouts, against, now) ?? []);
}

/** The one to open with: three months says the most, without being about a beginner. */
export function firstChoice(options: Comparison[]): Comparison | undefined {
  return options.find((c) => c.against === 'quarter') ?? options[0];
}

/** The day the first comparison becomes possible; null when that day is over, and it is workouts that are missing. */
export function possibleFrom(workouts: Workout[], now = new Date()): Date | null {
  if (workouts.length === 0) return null;
  const first = new Date(newestFirst(workouts)[workouts.length - 1].started_at);
  const from = new Date(first.getFullYear(), first.getMonth(), first.getDate() + PERIOD_DAYS);
  return dayNumber(from) > dayNumber(now) ? from : null;
}

export const isStronger = ({ then, now }: ComparedExercise) => isBetter(now, then);
export const strongerCount = ({ exercises }: Comparison) => exercises.filter(isStronger).length;
