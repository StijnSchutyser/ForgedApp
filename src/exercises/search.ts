import type { PartKey } from '../plans/types';
import { equipmentLabel, GROUPS } from './groups';
import { EXERCISES } from './library';
import type { EquipmentKey, Exercise, GroupKey } from './types';

/** An empty query or list doesn't filter. */
export type ExerciseFilter = { query: string; groups: GroupKey[]; equipment: EquipmentKey[] };

export const NO_FILTER: ExerciseFilter = { query: '', groups: [], equipment: [] };

/** Lower case, without accents and hyphens, so "een been" finds "Op één been staan". */
function simplify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-\s]+/g, ' ')
    .trim();
}

/** Everything an exercise can be found by: names, group and equipment. */
const searchText = new Map(
  EXERCISES.map((exercise) => {
    const group = GROUPS.find((g) => g.key === exercise.group);
    const words = [
      exercise.name,
      ...(exercise.aliases ?? []),
      group?.label ?? '',
      ...(group?.aliases ?? []),
      equipmentLabel(exercise.equipment),
    ];
    return [exercise.id, ` ${simplify(words.join(' '))}`];
  }),
);

/**
 * Exercises that match every word of the query (each as the start of a word, so "rekken"
 * doesn't find "optrekken"), one of the chosen groups and one of the chosen kinds of equipment.
 */
export function filterExercises({ query, groups, equipment }: ExerciseFilter): Exercise[] {
  const words = simplify(query).split(' ');
  return EXERCISES.filter(
    (exercise) =>
      (groups.length === 0 || groups.includes(exercise.group)) &&
      (equipment.length === 0 || equipment.includes(exercise.equipment)) &&
      words.every((word) => searchText.get(exercise.id)?.includes(` ${word}`)),
  );
}

export type ExerciseSection = { key: string; title: string; exercises: Exercise[] };

/**
 * Splits exercises into their groups. With a part, the exercises made for that part come first;
 * the others follow under the same groups, marked as others.
 */
export function groupExercises(exercises: Exercise[], part?: PartKey) {
  const inGroups = (list: Exercise[], prefix: string): ExerciseSection[] =>
    GROUPS.map((group) => ({
      key: `${prefix}/${group.key}`,
      title: group.label,
      exercises: list.filter((exercise) => exercise.group === group.key),
    })).filter((section) => section.exercises.length > 0);

  const fits = (exercise: Exercise) => !part || exercise.parts.includes(part);
  return {
    fitting: inGroups(exercises.filter(fits), 'fitting'),
    others: inGroups(exercises.filter((exercise) => !fits(exercise)), 'others'),
  };
}
