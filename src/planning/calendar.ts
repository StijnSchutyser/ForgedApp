import { displayName } from '../profile/format';
import type { Client } from '../pro/types';
import { dayNumber, fromIsoDay, isoDay, mondayBefore, monthOf } from '../lib/weeks';
import { longDate, shortDate, timeText } from '../workouts/format';
import type { Appointment } from './types';

export const DAY_MINUTES = 24 * 60;

export const dateOf = (day: number) => fromIsoDay(isoDay(day));

export const dayOf = (appointment: Appointment) => dayNumber(new Date(appointment.starts_at));

/** A moment on a day, in local time. Also right on the days the clock changes. */
export function momentOf(day: number, minutes: number) {
  const date = dateOf(day);
  date.setHours(0, minutes);
  return date;
}

const minutesIn = (date: Date) => date.getHours() * 60 + date.getMinutes();

/** Start and end in minutes after midnight. What goes on after midnight stops at the end of the day. */
export function minutesOf(appointment: Appointment) {
  const start = new Date(appointment.starts_at);
  const end = new Date(appointment.ends_at);
  return { start: minutesIn(start), end: dayNumber(end) > dayNumber(start) ? DAY_MINUTES : minutesIn(end) };
}

/** The six weeks a month is drawn in: what is loaded together. They hold every week with a day of that month. */
export function rangeOfMonth(day: number) {
  const first = mondayBefore(dayNumber(monthOf(day)));
  return { from: first, until: first + 42 };
}

/** The same date in another month; 31 January and one month further is the last day of February. */
export function addMonths(day: number, months: number) {
  const date = dateOf(day);
  const last = new Date(date.getFullYear(), date.getMonth() + months + 1, 0);
  return dayNumber(new Date(last.getFullYear(), last.getMonth(), Math.min(date.getDate(), last.getDate())));
}

/** "10:00–11:00" */
export const timesText = ({ starts_at, ends_at }: Pick<Appointment, 'starts_at' | 'ends_at'>) =>
  `${timeText(new Date(starts_at))}–${timeText(new Date(ends_at))}`;

/** "vandaag", "morgen" or "maandag 4 januari" */
export function comingDayText(date: Date, now = new Date()) {
  const days = dayNumber(date) - dayNumber(now);
  return days === 0 ? 'vandaag' : days === 1 ? 'morgen' : longDate(date);
}

/** "28 dec – 3 jan 2027" */
export function weekText(monday: number) {
  const sunday = dateOf(monday + 6);
  return `${shortDate(dateOf(monday))} – ${shortDate(sunday)} ${sunday.getFullYear()}`;
}

/** 45 -> "45 min", 60 -> "1 u", 90 -> "1 u 30 min" */
export function lengthText(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} u`, rest && `${rest} min`].filter(Boolean).join(' ');
}

/** 570 -> "9:30" */
export const clockText = (minutes: number) => `${Math.floor(minutes / 60) % 24}:${String(minutes % 60).padStart(2, '0')}`;

/** "9", "930", "9:30" or "9.30" -> minutes after midnight; null when it isn't a time. */
export function parseTime(text: string) {
  const parts = /^(\d{1,2})(?:[:.]?(\d{2}))?$/.exec(text.trim());
  if (!parts) return null;
  const [hours, minutes] = [Number(parts[1]), Number(parts[2] ?? 0)];
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}

/** Who or what an appointment is with. `clients` is null until they are loaded. */
export function whoOf({ client_id, title }: Appointment, clients: Client[] | null) {
  if (title) return { name: title, short: title, client: undefined };
  const client = clients?.find((c) => c.client_id === client_id);
  if (client) {
    const name = displayName(client, 'Klant zonder naam');
    return { name, short: client.first_name || name, client };
  }
  // Someone who isn't linked any more: the app no longer knows their name.
  const name = clients ? 'Vroegere klant' : 'Klant';
  return { name, short: name, client: undefined };
}

export type Placed = { appointment: Appointment; start: number; end: number; column: number; columns: number };

/** Puts the appointments of one day next to each other where they overlap. `shortest` is how long one looks at least. */
export function placeDay(appointments: Appointment[], shortest: number): Placed[] {
  const placed: Placed[] = [];
  /** Appointments that touch each other, directly or through another one. */
  let group: Placed[] = [];
  let groupEnd = 0;
  const looksUntil = ({ start, end }: { start: number; end: number }) => Math.max(end, start + shortest);

  for (const appointment of [...appointments].sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))) {
    const times = minutesOf(appointment);
    if (times.start >= groupEnd) group = [];
    let column = 0;
    while (group.some((other) => other.column === column && looksUntil(other) > times.start)) column++;
    const item = { appointment, ...times, column, columns: 1 };
    group.push(item);
    placed.push(item);
    groupEnd = Math.max(group.length > 1 ? groupEnd : 0, looksUntil(times));
    const columns = Math.max(...group.map((other) => other.column)) + 1;
    for (const other of group) other.columns = columns;
  }
  return placed;
}
