import { dayNumber, fromIsoDay, isoDay } from '../lib/weeks';
import { shortDate } from '../workouts/format';
import type { Workout } from '../workouts/types';

/** Which workouts to export. */
export type Choice = 'months3' | 'months12' | 'all' | 'custom';

/** Two days in a calendar, as day numbers (see lib/weeks). Both days count. `to` is null while only the first is chosen. */
export type DayRange = { from: number; to: number | null };

/** The same date so many months ago; 31 May minus 3 months is the last day of February. */
export function monthsBefore(day: number, months: number) {
  const date = fromIsoDay(isoDay(day));
  const lastOfMonth = new Date(date.getFullYear(), date.getMonth() - months + 1, 0);
  const sameDate = Math.min(date.getDate(), lastOfMonth.getDate());
  return dayNumber(new Date(lastOfMonth.getFullYear(), lastOfMonth.getMonth(), sameDate));
}

/** The days to export; null while the user is still choosing them. `first` is the day of the first workout. */
export function rangeOf(choice: Choice, custom: DayRange | null, first: number, today: number) {
  if (choice === 'custom') return custom && custom.to !== null ? { from: custom.from, to: custom.to } : null;
  if (choice === 'all') return { from: Math.min(first, today), to: today };
  return { from: monthsBefore(today, choice === 'months3' ? 3 : 12), to: today };
}

export const startDay = (workout: Workout) => dayNumber(new Date(workout.started_at));

/** "28 sep 2026" */
export function dayText(day: number) {
  const date = fromIsoDay(isoDay(day));
  return `${shortDate(date)} ${date.getFullYear()}`;
}
