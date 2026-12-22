/** Days since 1970 for the local calendar date. */
export function dayNumber(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

/** Week number since 1970, weeks starting on Monday (1 January 1970 was a Thursday). */
export function weekOf(day: number) {
  return Math.floor((day + 3) / 7);
}

/** The Monday a week starts on, as a local date. */
export function mondayOf(week: number) {
  const utc = new Date((week * 7 - 3) * 86_400_000);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
}
