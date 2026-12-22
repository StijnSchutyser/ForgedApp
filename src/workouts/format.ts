import { roundTo } from '../onboarding/units';
import type { UnitSystem } from '../profile/types';
import type { LoggedSet } from './types';

// Turns workout values into readable Dutch text, and typed text back into values.

const LB_PER_KG = 2.20462;
const DAYS = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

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

/** "82,5" in the user's unit -> kg. null when it is empty or not a number. */
export function parseWeight(text: string, units: UnitSystem): number | null {
  const clean = text.trim().replace(',', '.');
  if (!/^\d+\.?\d*$|^\.\d+$/.test(clean)) return null;
  const value = Number(clean);
  return roundTo(units === 'imperial' ? value / LB_PER_KG : value, 2);
}

/** Reps or seconds: a whole number above zero, otherwise null. */
export function parseAmount(text: string): number | null {
  return /^\d+$/.test(text.trim()) && Number(text) > 0 ? Number(text) : null;
}

/** "80 kg × 8", "12 reps" or "45 s". */
export function setText(set: LoggedSet, units: UnitSystem) {
  if (set.seconds !== null) return `${set.seconds} s`;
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
