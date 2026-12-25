import type { Workout } from '../workouts/types';
import { fromIsoDay } from '../lib/weeks';
import { PAIN_YES } from '../checkIns/types';
import type { Period } from './compare';

// What a client answered around their workouts, for a report.

/** Averages of the answers; null when nobody answered that question. */
export type Feel = { effort: number | null; energy: number | null; sleep_hours: number | null };

type Answered = Pick<Workout, 'id' | 'started_at' | 'check_in' | 'review'>;

/** What a client told their trainer about one workout. */
export type Mention = { workoutId: string; date: string; text: string };

/** "Pijn of ongemak?" is an open question, so people also type that there was none. */
const NO_PAIN = /^(nee+n?|geen|niets|niks|nvt|n\.v\.t|no|nope|geen (pijn|ongemak|last)|[-/x]+)[.! ]*$/i;

export function inPeriod(workouts: Workout[], { from, to }: Period) {
  const start = fromIsoDay(from);
  const end = fromIsoDay(to);
  end.setDate(end.getDate() + 1);
  return workouts.filter((w) => {
    const at = Date.parse(w.started_at);
    return at >= start.getTime() && at < end.getTime();
  });
}

function average(values: (number | null | undefined)[]) {
  const known = values.filter((v) => typeof v === 'number');
  return known.length ? Math.round((known.reduce((sum, v) => sum + v, 0) / known.length) * 10) / 10 : null;
}

export function feelOf(workouts: Workout[]): Feel {
  return {
    effort: average(workouts.map((w) => w.review?.effort)),
    energy: average(workouts.map((w) => w.check_in?.energy)),
    sleep_hours: average(workouts.map((w) => w.check_in?.sleep_hours)),
  };
}

export const hasFeel = (feel: Feel) => Object.values(feel).some((value) => value !== null);

/** Pain before or after a workout, one mention per workout. */
export function painOf(workouts: Answered[]): Mention[] {
  return workouts.flatMap(({ id, started_at, check_in, review }) => {
    const before = check_in?.feelings.includes('pain') ? (check_in.pain_where ?? 'Pijntje of ongemak') : null;
    const said = review?.pain && !NO_PAIN.test(review.pain.trim()) ? review.pain : null;
    // Only said that it hurt, not where; the answer from before the workout can say more.
    const after = said === PAIN_YES ? (before ? null : 'Pijntje of ongemak') : said;
    const text = [...new Set([before, after].filter((t) => t !== null))].join('. ');
    return text ? [{ workoutId: id, date: started_at, text }] : [];
  });
}

export function remarksOf(workouts: Answered[]): Mention[] {
  return workouts.flatMap(({ id, started_at, review }) =>
    review?.for_trainer ? [{ workoutId: id, date: started_at, text: `“${review.for_trainer}”` }] : [],
  );
}
