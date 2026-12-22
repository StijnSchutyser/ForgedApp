import type { PartKey } from '../plans/types';
import type { EquipmentKey, ExerciseArea, GroupKey } from './types';

type Group = {
  key: GroupKey;
  label: string;
  /** What its exercises have in common, unless an exercise says otherwise. */
  parts: PartKey[];
  area?: ExerciseArea;
  /** Other words that find the whole group. */
  aliases?: string[];
};

/** The groups of the library, in the order the app shows them, under a heading in the filter. */
export const GROUP_SECTIONS: { label: string; groups: Group[] }[] = [
  {
    label: 'Bovenlichaam',
    groups: [
      { key: 'chest', label: 'Borst', parts: ['strength'], area: 'upper', aliases: ['chest'] },
      { key: 'back', label: 'Rug', parts: ['strength'], area: 'upper', aliases: ['back'] },
      { key: 'shoulders', label: 'Schouders', parts: ['strength'], area: 'upper', aliases: ['shoulders'] },
      { key: 'biceps', label: 'Biceps', parts: ['strength'], area: 'upper', aliases: ['armen', 'arms'] },
      { key: 'triceps', label: 'Triceps', parts: ['strength'], area: 'upper', aliases: ['armen', 'arms'] },
      { key: 'forearms', label: 'Onderarmen', parts: ['strength'], area: 'upper', aliases: ['forearms', 'grip'] },
    ],
  },
  {
    label: 'Core en onderlichaam',
    groups: [
      { key: 'core', label: 'Core', parts: ['strength'], area: 'core', aliases: ['buik', 'buikspieren', 'abs'] },
      { key: 'quads', label: 'Bovenbenen', parts: ['strength'], area: 'lower', aliases: ['quadriceps', 'benen', 'legs'] },
      { key: 'hamstrings', label: 'Hamstrings', parts: ['strength'], area: 'lower', aliases: ['benen', 'legs'] },
      { key: 'glutes', label: 'Billen en heupen', parts: ['strength'], area: 'lower', aliases: ['glutes', 'benen', 'legs', 'heupen'] },
      { key: 'calves', label: 'Kuiten', parts: ['strength'], area: 'lower', aliases: ['calves', 'benen', 'legs'] },
    ],
  },
  {
    label: 'Andere',
    groups: [
      { key: 'fullbody', label: 'Full body', parts: ['strength'], aliases: ['hele lichaam'] },
      { key: 'cardio', label: 'Cardio', parts: ['cardio'], aliases: ['conditie'] },
      { key: 'balance', label: 'Balans', parts: ['balance'], area: 'lower', aliases: ['evenwicht'] },
      { key: 'skill', label: 'Skills', parts: ['skill'], area: 'upper', aliases: ['calisthenics'] },
      { key: 'mobility', label: 'Mobiliteit en stretching', parts: ['cooldown'], aliases: ['mobility', 'stretchen'] },
    ],
  },
];

export const GROUPS = GROUP_SECTIONS.flatMap((section) => section.groups);

export const EQUIPMENT: { key: EquipmentKey; label: string }[] = [
  { key: 'none', label: 'Zonder materiaal' },
  { key: 'barbell', label: 'Barbell' },
  { key: 'dumbbell', label: 'Dumbbells' },
  { key: 'kettlebell', label: 'Kettlebell' },
  { key: 'machine', label: 'Machine' },
  { key: 'cable', label: 'Kabel' },
  { key: 'band', label: 'Weerstandsband' },
  { key: 'bar', label: 'Optrek- of dipstang' },
  { key: 'other', label: 'Ander materiaal' },
];

export function groupLabel(key: GroupKey) {
  return GROUPS.find((group) => group.key === key)?.label ?? key;
}

export function equipmentLabel(key: EquipmentKey) {
  return EQUIPMENT.find((equipment) => equipment.key === key)?.label ?? key;
}
