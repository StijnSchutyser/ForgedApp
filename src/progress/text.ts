import { timeAmountText, type AmountUnit } from '../exercises/amount';
import { fromIsoDay } from '../lib/weeks';
import type { UnitSystem } from '../profile/types';
import { shortDate, weightText } from '../workouts/format';
import type { LoggedSet } from '../workouts/types';
import { strongerCount, type Against, type Comparison, type Period } from './compare';

// A comparison in words. Works for the person themselves and for their trainer, so without "je".

export const AGAINST_LABEL: Record<Against, string> = {
  month: '4 weken terug',
  quarter: '3 maanden terug',
  start: 'Het begin',
};

const WHEN: Record<Against, string> = {
  month: '4 weken geleden',
  quarter: '3 maanden geleden',
  start: 'in de eerste 4 weken',
};

/** After "De laatste 4 weken naast". */
const BESIDE: Record<Against, string> = {
  month: 'de 4 weken ervoor',
  quarter: 'die van 3 maanden geleden',
  start: 'de eerste 4',
};

/** "5 van 6 oefeningen sterker"; without progress just what is there, not a verdict. */
export function headline(comparison: Comparison) {
  const total = comparison.exercises.length;
  const stronger = strongerCount(comparison);
  if (total === 0) return 'Andere oefeningen dan toen';
  const word = total === 1 ? 'oefening' : 'oefeningen';
  return stronger ? `${stronger} van ${total} ${word} sterker` : `${total} ${word}, toen en nu`;
}

/** The line that goes with the headline: "Dan 3 maanden geleden". */
export function subline(comparison: Comparison) {
  return strongerCount(comparison) ? `Dan ${WHEN[comparison.against]}` : `De laatste 4 weken naast ${BESIDE[comparison.against]}`;
}

/** Both in one sentence, for a card. */
export function summary(comparison: Comparison) {
  return strongerCount(comparison)
    ? `${headline(comparison)} dan ${WHEN[comparison.against]}`
    : 'De beste sets van twee periodes naast elkaar';
}

/** "5 sep – 2 okt" */
export const periodText = ({ from, to }: Period) => `${shortDate(fromIsoDay(from))} – ${shortDate(fromIsoDay(to))}`;

/** One decimal at most: 2.75 -> "2,8". */
export const decimalText = (value: number) => String(Math.round(value * 10) / 10).replace('.', ',');

/** What two sets differ in: the weight, else the reps, else the time. */
function measure(then: LoggedSet, now: LoggedSet): keyof LoggedSet {
  const differs = (['weight_kg', 'reps', 'seconds'] as const).find((key) => (then[key] ?? 0) !== (now[key] ?? 0));
  return differs ?? 'weight_kg';
}

/** "20 kg meer", "2 reps minder" or "Gelijk gebleven" */
export function differenceText(then: LoggedSet, now: LoggedSet, units: UnitSystem, unit: AmountUnit) {
  const key = measure(then, now);
  const difference = (now[key] ?? 0) - (then[key] ?? 0);
  if (difference === 0) return 'Gelijk gebleven';
  const size = Math.abs(difference);
  const amount =
    key === 'weight_kg' ? weightText(size, units) : key === 'reps' ? `${size} ${size === 1 ? 'rep' : 'reps'}` : timeAmountText(size, unit);
  return `${amount} ${difference > 0 ? 'meer' : 'minder'}`;
}

/** Lengths of the two bars, from 0 to 1: weight when there is any, else reps or time. */
export function barLengths(then: LoggedSet, now: LoggedSet): [number, number] {
  const key = (['weight_kg', 'reps', 'seconds'] as const).find((k) => then[k] || now[k]) ?? 'reps';
  const highest = Math.max(then[key] ?? 0, now[key] ?? 0) || 1;
  return [(then[key] ?? 0) / highest, (now[key] ?? 0) / highest];
}
