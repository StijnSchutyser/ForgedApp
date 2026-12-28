import type { UnitSystem } from '../profile/types';
import { timeText, unitLabel, weightNumber } from '../workouts/format';
import type { LoggedExercise, Workout } from '../workouts/types';
import { dayNumber, isoDay } from '../lib/weeks';

// The user's workouts as a table with one row per set, so it can be sorted, filtered and added up. Made for
// Excel, Numbers and Google Sheets in Dutch or Belgian settings: semicolons between the columns, decimal commas.

const SEPARATOR = ';';
/** Tells Excel that the text is UTF-8; without it, "é" goes wrong. */
const BYTE_ORDER_MARK = '\uFEFF';

/** Text somebody typed. A spreadsheet would run a text that starts like a formula, so that gets an apostrophe in front. */
const typed = (text: string | null | undefined) => (text && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text);

function cell(value: string | number | null | undefined) {
  const text = String(value ?? '');
  return /[;"\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** One row for every set of these workouts, the oldest workout first. Weights are in the user's own unit. */
export function workoutsCsv(workouts: Workout[], units: UnitSystem) {
  const header = [
    'Datum', 'Begin', 'Einde', 'Workout', 'Oefening', 'Superset of circuit', 'Set',
    `Gewicht (${unitLabel(units)})`, 'Reps', 'Tijd (seconden)', 'Stappen', 'Tempo', 'Notitie',
  ];
  const oldestFirst = [...workouts].sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at));
  const rows = oldestFirst.flatMap((workout) => workout.exercises.flatMap((exercise) => setRows(workout, exercise, units)));
  return BYTE_ORDER_MARK + [header, ...rows].map((row) => row.map(cell).join(SEPARATOR) + '\r\n').join('');
}

function setRows(workout: Workout, exercise: LoggedExercise, units: UnitSystem) {
  const start = new Date(workout.started_at);
  return exercise.sets.map((set, i) => [
    isoDay(dayNumber(start)),
    timeText(start),
    timeText(new Date(workout.finished_at)),
    typed(workout.name),
    typed(exercise.name),
    exercise.block,
    i + 1,
    set.weight_kg === null ? null : weightNumber(set.weight_kg, units),
    set.reps,
    set.seconds,
    set.steps,
    typed(exercise.tempo),
    typed(exercise.note),
  ]);
}
