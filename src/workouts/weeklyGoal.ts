import { dayNumber, weekOf } from '../lib/weeks';

/**
 * How this week is going against the user's own goal:
 * onTrack = enough days left, atRisk = getting tight, starting = joined halfway through this week, so
 * the goal doesn't count yet, missed = not enough days left, reached = done.
 */
export type WeekStatus = {
  kind: 'onTrack' | 'atRisk' | 'starting' | 'missed' | 'reached';
  done: number;
  /** Training days still to go. */
  left: number;
  /** Days left to train on, today included unless the user already trained today. */
  daysLeft: number;
  trainedToday: boolean;
};

export function weekStatus({
  goal,
  trainedDays,
  startedAt,
  now = new Date(),
}: {
  /** Days a week. */
  goal: number;
  /** Seven values, Monday to Sunday of this week. */
  trainedDays: boolean[];
  /** When the user started with Forged; a half first week doesn't count. */
  startedAt: Date | null;
  now?: Date;
}): WeekStatus {
  const today = (now.getDay() + 6) % 7;
  const done = trainedDays.filter(Boolean).length;
  const left = Math.max(0, goal - done);
  const daysLeft = 7 - today - (trainedDays[today] ? 1 : 0);
  const result = (kind: WeekStatus['kind']) => ({ kind, done, left, daysLeft, trainedToday: trainedDays[today] });

  if (left === 0) return result('reached');
  const spare = daysLeft - left;
  // Tight: at most one rest day left, and more than half of the week's rest days used up.
  if (spare >= 0 && !(spare <= 1 && spare < (7 - goal) / 2)) return result('onTrack');
  if (startedAt && joinedDuringWeekOf(now, startedAt)) return result('starting');
  return result(spare < 0 ? 'missed' : 'atRisk');
}

/** True when the user joined this week, after Monday. */
function joinedDuringWeekOf(now: Date, startedAt: Date) {
  return weekOf(dayNumber(startedAt)) === weekOf(dayNumber(now)) && startedAt.getDay() !== 1;
}

const times = (n: number) => `${n} ${n === 1 ? 'training' : 'trainingen'}`;

/** One line for the week card. */
export function weekLine({ kind, left, daysLeft, trainedToday }: WeekStatus): string {
  switch (kind) {
    case 'reached':
      return 'Weekdoel gehaald. Sterk gedaan!';
    case 'onTrack':
      return `Je ligt op schema. Nog ${times(left)} deze week.`;
    case 'atRisk':
      if (daysLeft === 1) return `${trainedToday ? 'Morgen' : 'Vandaag'} is je laatste kans om je weekdoel te halen.`;
      return `Het wordt krap: nog ${times(left)} in ${daysLeft} dagen.`;
    case 'starting':
      return 'Je eerste volle week begint maandag. Alles wat je nu al traint, is winst.';
    case 'missed':
      return 'Je weekdoel lukt deze week niet meer, maar elke training telt.';
  }
}

/** Hour of the day a nudge arrives: late enough to know the day, early enough to still go. */
const NUDGE_HOUR = 17;

export type Nudge = { date: Date; title: string; body: string };

/**
 * The first moment in a week when the goal gets tight if the user doesn't train until then.
 * Null when that moment doesn't come. `from` is now, or the Monday of a later week.
 */
export function nextNudge({
  goal,
  trainedDays,
  startedAt,
  streak,
  from,
}: {
  goal: number;
  trainedDays: boolean[];
  startedAt: Date | null;
  /** Weeks in a row the user stands to lose. */
  streak: number;
  from: Date;
}): Nudge | null {
  const today = (from.getDay() + 6) % 7;
  for (let day = today; day < 7; day++) {
    if (trainedDays[day]) continue; // Already trained that day.
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + day - today, NUDGE_HOUR);
    if (date <= from) continue;
    const status = weekStatus({ goal, trainedDays, startedAt, now: date });
    if (status.kind !== 'atRisk') continue;
    const savesStreak = streak > 0 && status.done === 0;
    return {
      date,
      title: status.daysLeft === 1 ? 'Laatste kans voor je weekdoel' : 'Je weekdoel wordt krap',
      body:
        (status.daysLeft === 1
          ? 'Train vandaag nog en je haalt het.'
          : `Nog ${times(status.left)} in ${status.daysLeft} dagen. Vandaag een goed moment?`) +
        (savesStreak ? ` Zo hou je ook je streak van ${streak} ${streak === 1 ? 'week' : 'weken'}.` : ''),
    };
  }
  return null;
}
