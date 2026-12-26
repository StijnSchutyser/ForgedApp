import { stepsText, timeAmountText, type AmountUnit } from '../exercises/amount';
import { roundTo } from '../onboarding/units';
import { dayNumber } from '../lib/weeks';
import type { UnitSystem } from '../profile/types';
import type { LoggedSet } from './types';

// Turns workout values into readable Dutch text, and typed text back into values.

const LB_PER_KG = 2.20462;
const DAYS = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
const LONG_DAYS = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

const LONG_MONTHS = [
  'januari', 'februari', 'maart', 'april', 'mei', 'juni',
  'juli', 'augustus', 'september', 'oktober', 'november', 'december',
];

export const unitLabel = (units: UnitSystem) => (units === 'imperial' ? 'lb' : 'kg');

const fromKg = (kg: number, units: UnitSystem) => (units === 'imperial' ? kg * LB_PER_KG : kg);

/** 82.5 -> "82,5"; at most two decimals (1,25 kg plates), none when they are zero. */
export function weightNumber(kg: number, units: UnitSystem) {
  return String(roundTo(fromKg(kg, units), units === 'imperial' ? 1 : 2)).replace('.', ',');
}

export const weightText = (kg: number, units: UnitSystem) => `${weightNumber(kg, units)} ${unitLabel(units)}`;

/** Large totals: whole numbers with a dot per thousand, "12.480 kg". */
export function volumeText(kg: number, units: UnitSystem) {
  const whole = String(Math.round(fromKg(kg, units)));
  return `${whole.replace(/\B(?=(\d{3})+$)/g, '.')} ${unitLabel(units)}`;
}

/** From here on a total is written in thousands where there is little room. */
const SHORT_FROM = 10_000;

/**
 * Totals next to each other in little room: "8.450 kg", or from ten thousand on "13,0 ton" (in pounds
 * "28,7k lb"). All of them the same way, so they can be compared.
 */
export function shortVolumes(kgs: number[], units: UnitSystem): string[] {
  if (kgs.every((kg) => fromKg(kg, units) < SHORT_FROM)) return kgs.map((kg) => volumeText(kg, units));
  return kgs.map((kg) => {
    const thousands = (fromKg(kg, units) / 1000).toFixed(1).replace('.', ',');
    return units === 'imperial' ? `${thousands}k lb` : `${thousands} ton`;
  });
}

/** "82,5" in the user's unit -> kg. null when it is empty or not a number. */
export function parseWeight(text: string, units: UnitSystem): number | null {
  const clean = text.trim().replace(',', '.');
  if (!/^\d+\.?\d*$|^\.\d+$/.test(clean)) return null;
  const value = Number(clean);
  return roundTo(units === 'imperial' ? value / LB_PER_KG : value, 2);
}

/** "80 kg × 8", "12 reps", "45 s", "30 min" or "40 stappen". */
export function setText(set: LoggedSet, units: UnitSystem, unit: AmountUnit) {
  if (set.steps) return stepsText(set.steps);
  if (set.seconds !== null) return timeAmountText(set.seconds, unit);
  return set.weight_kg ? `${weightText(set.weight_kg, units)} × ${set.reps}` : `${set.reps} reps`;
}

/** "di 22 dec" */
export function dateText(date: Date) {
  return `${DAYS[date.getDay()]} ${shortDate(date)}`;
}

/** "22 dec" */
export function shortDate(date: Date) {
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** "maandag 21 december" */
export function longDate(date: Date) {
  return `${LONG_DAYS[date.getDay()]} ${date.getDate()} ${LONG_MONTHS[date.getMonth()]}`;
}

/** "vandaag", "gisteren" or "op maandag 21 dec": after "Laatst gedaan". */
export function sinceText(date: Date, now = new Date()) {
  const days = dayNumber(now) - dayNumber(date);
  if (days <= 0) return 'vandaag';
  return days === 1 ? 'gisteren' : `op ${LONG_DAYS[date.getDay()]} ${shortDate(date)}`;
}

/** "vandaag", "gisteren" or "maandag": for a day of the past week. */
export function dayText(date: Date, now = new Date()) {
  const days = dayNumber(now) - dayNumber(date);
  if (days <= 0) return 'vandaag';
  return days === 1 ? 'gisteren' : LONG_DAYS[date.getDay()];
}

/** "december 2026" */
export function monthText(date: Date) {
  return `${LONG_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** "14:05" */
export function timeText(date: Date) {
  return `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** "48 min" or "1 u 12 min" */
export function durationText(from: string, to: string) {
  const minutes = Math.max(1, Math.round((Date.parse(to) - Date.parse(from)) / 60_000));
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours} u ${minutes % 60} min` : `${minutes} min`;
}

export const setsText = (count: number) => (count === 1 ? '1 set' : `${count} sets`);
