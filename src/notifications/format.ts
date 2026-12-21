const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

/** Short age as in the list: "nu", "7 min", "3 u", "2 d", "4 w". */
export function shortAge(iso: string, now = Date.now()) {
  const diff = Math.max(0, now - new Date(iso).getTime());
  if (diff < MINUTE) return 'nu';
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)} min`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)} u`;
  if (diff < WEEK) return `${Math.floor(diff / DAY)} d`;
  return `${Math.floor(diff / WEEK)} w`;
}

/** The same age written out, for screen readers: "2 dagen geleden". */
export function spokenAge(iso: string, now = Date.now()) {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const say = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more} geleden`;
  if (diff < MINUTE) return 'zojuist';
  if (diff < HOUR) return say(Math.floor(diff / MINUTE), 'minuut', 'minuten');
  if (diff < DAY) return say(Math.floor(diff / HOUR), 'uur', 'uur');
  if (diff < WEEK) return say(Math.floor(diff / DAY), 'dag', 'dagen');
  return say(Math.floor(diff / WEEK), 'week', 'weken');
}
