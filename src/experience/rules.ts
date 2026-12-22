import type { ExperienceLevel } from '../profile/types';

/**
 * When has someone outgrown their experience level? The limits match the onboarding question:
 * Gemiddeld = from 1 year and 2 times a week, Gevorderd = from 3 years and 3 times a week.
 */
const ORDER: ExperienceLevel[] = ['beginner', 'intermediate', 'advanced'];
const REQUIRED = {
  intermediate: { years: 1, perWeek: 2 },
  advanced: { years: 3, perWeek: 3 },
};
/** Years someone has at least when they pick a level themselves. */
const STARTING_YEARS: Record<ExperienceLevel, number> = { beginner: 0, intermediate: 1, advanced: 3 };

const YEAR_WEEKS = 52;
/** Weeks trained that count as a full year: leaves room for holidays and illness. */
const ACTIVE_WEEKS_PER_YEAR = 45;
/** Consistent = reaching the weekly number in at least this many of the last 52 weeks. */
const CONSISTENT_WEEKS = 40;

export type ExperienceUpgrade = {
  from: ExperienceLevel;
  to: ExperienceLevel;
  /** Weeks with at least one workout, out of the last 52. */
  weeksTrained: number;
  /** Average number of training days in those weeks. */
  perWeek: number;
};

export function isHigherLevel(level: ExperienceLevel, than: ExperienceLevel) {
  return ORDER.indexOf(level) > ORDER.indexOf(than);
}

/** The highest level the user has earned, or null when their level still fits. */
export function suggestUpgrade({
  level,
  since,
  declined,
  workoutDates,
  now = new Date(),
}: {
  level: ExperienceLevel;
  /** When the current level was set. */
  since: Date;
  /** Highest level the user already turned down. */
  declined: ExperienceLevel | null;
  workoutDates: Date[];
  now?: Date;
}): ExperienceUpgrade | null {
  // Training days per week; two workouts on one day count once.
  const daysPerWeek = new Map<number, number>();
  for (const day of new Set(workoutDates.map(dayNumber))) {
    const week = weekOf(day);
    daysPerWeek.set(week, (daysPerWeek.get(week) ?? 0) + 1);
  }

  // Look at full weeks only: the current week isn't finished yet.
  const thisWeek = weekOf(dayNumber(now));
  const firstWeek = weekOf(dayNumber(since));
  const activeWeeks = [...daysPerWeek.keys()].filter((w) => w >= firstWeek && w < thisWeek).length;
  const years = STARTING_YEARS[level] + activeWeeks / ACTIVE_WEEKS_PER_YEAR;

  const lastYear = [...daysPerWeek].filter(([w]) => w >= thisWeek - YEAR_WEEKS && w < thisWeek).map(([, days]) => days);
  const perWeek = lastYear.length ? lastYear.reduce((sum, days) => sum + days, 0) / lastYear.length : 0;

  for (const to of ['advanced', 'intermediate'] as const) {
    if (!isHigherLevel(to, level) || (declined && !isHigherLevel(to, declined))) continue;
    const consistentWeeks = lastYear.filter((days) => days >= REQUIRED[to].perWeek).length;
    if (years >= REQUIRED[to].years && consistentWeeks >= CONSISTENT_WEEKS) {
      return { from: level, to, weeksTrained: lastYear.length, perWeek };
    }
  }
  return null;
}

/** Days since 1970 for the local calendar date. */
function dayNumber(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

/** Week number since 1970, weeks starting on Monday (1 January 1970 was a Thursday). */
function weekOf(day: number) {
  return Math.floor((day + 3) / 7);
}
