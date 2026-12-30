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

/** The local calendar date of a day number, as "2026-12-25". */
export function isoDay(day: number) {
  return new Date(day * 86_400_000).toISOString().slice(0, 10);
}

/** "2026-12-25" as a local date. */
export function fromIsoDay(text: string) {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export const WEEKDAYS = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];

/** The first day of the month a day is in. */
export function monthOf(day: number) {
  const date = fromIsoDay(isoDay(day));
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** The Monday of the week a day is in, as a day number. */
export const mondayBefore = (day: number) => day - ((day + 3) % 7);

/** The days of a month in weeks from Monday to Sunday, with null outside the month. Always six weeks, so nothing moves in another month. */
export function weeksOf(month: Date) {
  const first = dayNumber(month);
  const last = dayNumber(new Date(month.getFullYear(), month.getMonth() + 1, 0));
  const monday = mondayBefore(first);
  return Array.from({ length: 6 }, (_, week) =>
    WEEKDAYS.map((_, i) => {
      const day = monday + week * 7 + i;
      return day < first || day > last ? null : day;
    }),
  );
}
