import type { PartKey } from '../plans/types';
import type { Exercise } from './types';

/**
 * The exercise library: the same for every user and part of the app, so it also works offline.
 * Adding an exercise or changing a name is safe. Never change or remove an id: saved plans use it.
 */
export const EXERCISES: Exercise[] = [
  // Warm-up
  { id: 'jumping-jacks', name: 'Jumping jacks', logType: 'time', parts: ['warmup', 'cardio'] },
  { id: 'high-knees', name: 'Knieheffen op de plaats', logType: 'time', parts: ['warmup', 'cardio'], aliases: ['high knees'] },
  { id: 'arm-circles', name: 'Armcirkels', logType: 'time', parts: ['warmup'], area: 'upper', aliases: ['arm circles'] },
  { id: 'leg-swings', name: 'Beenzwaaien', logType: 'reps', parts: ['warmup'], area: 'lower', aliases: ['leg swings'] },
  { id: 'hip-circles', name: 'Heupcirkels', logType: 'reps', parts: ['warmup'], area: 'lower', aliases: ['hip circles'] },
  { id: 'cat-cow', name: 'Kat-koe', logType: 'reps', parts: ['warmup', 'cooldown'], area: 'core', aliases: ['cat cow'] },
  { id: 'inchworm', name: 'Inchworm', logType: 'reps', parts: ['warmup'] },
  { id: 'band-pull-apart', name: 'Band pull-apart', logType: 'reps', parts: ['warmup'], area: 'upper', aliases: ['weerstandsband'] },
  { id: 'worlds-greatest-stretch', name: "World's greatest stretch", logType: 'reps', parts: ['warmup'] },

  // Balance
  { id: 'single-leg-stand', name: 'Op één been staan', logType: 'time', parts: ['balance'], area: 'lower', aliases: ['single leg stand'] },
  { id: 'tandem-walk', name: 'Koorddanserspas', logType: 'time', parts: ['balance'], area: 'lower', aliases: ['tandem walk', 'heel to toe'] },
  { id: 'single-leg-reach', name: 'Reiken op één been', logType: 'reps', parts: ['balance'], area: 'lower', aliases: ['single leg reach'] },
  { id: 'bird-dog', name: 'Bird dog', logType: 'reps', parts: ['balance', 'warmup'], area: 'core' },
  { id: 'balance-board', name: 'Balansbord', logType: 'time', parts: ['balance'], area: 'lower', aliases: ['balance board', 'bosu'] },
  { id: 'tree-pose', name: 'Boomhouding', logType: 'time', parts: ['balance'], area: 'lower', aliases: ['tree pose', 'yoga'] },

  // Skill
  { id: 'wall-handstand', name: 'Handstand tegen de muur', logType: 'time', parts: ['skill'], area: 'upper', aliases: ['wall handstand'] },
  { id: 'handstand', name: 'Handstand', logType: 'time', parts: ['skill'], area: 'upper' },
  { id: 'crow-pose', name: 'Kraaihouding', logType: 'time', parts: ['skill', 'balance'], area: 'upper', aliases: ['crow pose', 'crow stand'] },
  { id: 'l-sit', name: 'L-sit', logType: 'time', parts: ['skill'], area: 'core' },
  { id: 'tuck-planche', name: 'Tuck planche', logType: 'time', parts: ['skill'], area: 'upper' },
  { id: 'tuck-front-lever', name: 'Tuck front lever', logType: 'time', parts: ['skill'], area: 'upper' },
  { id: 'muscle-up', name: 'Muscle-up', logType: 'reps', parts: ['skill'], area: 'upper' },
  { id: 'pistol-squat', name: 'Pistol squat', logType: 'reps', parts: ['skill', 'balance'], area: 'lower' },

  // Strength: lower body
  { id: 'back-squat', name: 'Back squat', logType: 'weight_reps', parts: ['strength'], area: 'lower', aliases: ['kniebuiging', 'barbell squat'] },
  { id: 'front-squat', name: 'Front squat', logType: 'weight_reps', parts: ['strength'], area: 'lower', aliases: ['kniebuiging'] },
  { id: 'goblet-squat', name: 'Goblet squat', logType: 'weight_reps', parts: ['strength'], area: 'lower', aliases: ['kniebuiging'] },
  { id: 'bodyweight-squat', name: 'Squat zonder gewicht', logType: 'reps', parts: ['strength', 'warmup'], area: 'lower', aliases: ['air squat', 'kniebuiging'] },
  { id: 'deadlift', name: 'Deadlift', logType: 'weight_reps', parts: ['strength'], area: 'lower' },
  { id: 'romanian-deadlift', name: 'Romanian deadlift', logType: 'weight_reps', parts: ['strength'], area: 'lower', aliases: ['rdl'] },
  { id: 'hip-thrust', name: 'Hip thrust', logType: 'weight_reps', parts: ['strength'], area: 'lower' },
  { id: 'glute-bridge', name: 'Glute bridge', logType: 'reps', parts: ['strength', 'warmup'], area: 'lower', aliases: ['bekkenlift'] },
  { id: 'lunge', name: 'Lunges met dumbbells', logType: 'weight_reps', parts: ['strength'], area: 'lower', aliases: ['uitvalspas', 'halters'] },
  { id: 'bulgarian-split-squat', name: 'Bulgarian split squat', logType: 'weight_reps', parts: ['strength'], area: 'lower' },
  { id: 'leg-press', name: 'Leg press', logType: 'weight_reps', parts: ['strength'], area: 'lower' },
  { id: 'leg-extension', name: 'Leg extension', logType: 'weight_reps', parts: ['strength'], area: 'lower' },
  { id: 'leg-curl', name: 'Leg curl', logType: 'weight_reps', parts: ['strength'], area: 'lower' },
  { id: 'calf-raise', name: 'Calf raise', logType: 'weight_reps', parts: ['strength'], area: 'lower', aliases: ['kuiten'] },

  // Strength: upper body
  { id: 'bench-press', name: 'Bench press', logType: 'weight_reps', parts: ['strength'], area: 'upper', aliases: ['bankdrukken'] },
  { id: 'incline-dumbbell-press', name: 'Incline dumbbell press', logType: 'weight_reps', parts: ['strength'], area: 'upper', aliases: ['schuin bankdrukken'] },
  { id: 'overhead-press', name: 'Overhead press', logType: 'weight_reps', parts: ['strength'], area: 'upper', aliases: ['shoulder press', 'schouderdrukken', 'military press'] },
  { id: 'push-up', name: 'Push-up', logType: 'reps', parts: ['strength'], area: 'upper', aliases: ['opdrukken', 'pushup'] },
  { id: 'dip', name: 'Dips', logType: 'reps', parts: ['strength'], area: 'upper' },
  { id: 'chest-fly', name: 'Chest fly', logType: 'weight_reps', parts: ['strength'], area: 'upper', aliases: ['borst'] },
  { id: 'lateral-raise', name: 'Lateral raise', logType: 'weight_reps', parts: ['strength'], area: 'upper', aliases: ['zijwaarts heffen', 'schouders'] },
  { id: 'pull-up', name: 'Pull-up', logType: 'reps', parts: ['strength'], area: 'upper', aliases: ['optrekken', 'pullup'] },
  { id: 'chin-up', name: 'Chin-up', logType: 'reps', parts: ['strength'], area: 'upper', aliases: ['optrekken'] },
  { id: 'lat-pulldown', name: 'Lat pulldown', logType: 'weight_reps', parts: ['strength'], area: 'upper', aliases: ['rug'] },
  { id: 'barbell-row', name: 'Barbell row', logType: 'weight_reps', parts: ['strength'], area: 'upper', aliases: ['roeien', 'rug', 'bent over row'] },
  { id: 'dumbbell-row', name: 'Dumbbell row', logType: 'weight_reps', parts: ['strength'], area: 'upper', aliases: ['roeien', 'rug'] },
  { id: 'seated-cable-row', name: 'Seated cable row', logType: 'weight_reps', parts: ['strength'], area: 'upper', aliases: ['roeien', 'rug'] },
  { id: 'face-pull', name: 'Face pull', logType: 'weight_reps', parts: ['strength'], area: 'upper' },
  { id: 'biceps-curl', name: 'Biceps curl', logType: 'weight_reps', parts: ['strength'], area: 'upper', aliases: ['armen'] },
  { id: 'hammer-curl', name: 'Hammer curl', logType: 'weight_reps', parts: ['strength'], area: 'upper', aliases: ['biceps', 'armen'] },
  { id: 'triceps-pushdown', name: 'Triceps pushdown', logType: 'weight_reps', parts: ['strength'], area: 'upper', aliases: ['armen'] },

  // Strength: core
  { id: 'plank', name: 'Plank', logType: 'time', parts: ['strength'], area: 'core', aliases: ['buik'] },
  { id: 'side-plank', name: 'Zijwaartse plank', logType: 'time', parts: ['strength'], area: 'core', aliases: ['side plank', 'buik'] },
  { id: 'dead-bug', name: 'Dead bug', logType: 'reps', parts: ['strength', 'warmup'], area: 'core', aliases: ['buik'] },
  { id: 'hanging-leg-raise', name: 'Hanging leg raise', logType: 'reps', parts: ['strength'], area: 'core', aliases: ['buik'] },
  { id: 'crunch', name: 'Crunch', logType: 'reps', parts: ['strength'], area: 'core', aliases: ['buik', 'sit-up'] },
  { id: 'russian-twist', name: 'Russian twist', logType: 'reps', parts: ['strength'], area: 'core', aliases: ['buik'] },

  // Cardio
  { id: 'running', name: 'Hardlopen', logType: 'time', parts: ['cardio'], aliases: ['running', 'lopen', 'loopband'] },
  { id: 'walking', name: 'Wandelen', logType: 'time', parts: ['cardio', 'warmup', 'cooldown'], aliases: ['walking', 'loopband'] },
  { id: 'cycling', name: 'Fietsen', logType: 'time', parts: ['cardio', 'warmup', 'cooldown'], aliases: ['cycling', 'hometrainer'] },
  { id: 'rowing', name: 'Roeien op roeitoestel', logType: 'time', parts: ['cardio', 'warmup'], aliases: ['rowing', 'roeier'] },
  { id: 'elliptical', name: 'Crosstrainer', logType: 'time', parts: ['cardio', 'warmup'], aliases: ['elliptical'] },
  { id: 'stair-climber', name: 'Traploper', logType: 'time', parts: ['cardio'], aliases: ['stairmaster', 'stair climber'] },
  { id: 'jump-rope', name: 'Touwtjespringen', logType: 'time', parts: ['cardio', 'warmup'], aliases: ['jump rope', 'skipping'] },
  { id: 'burpee', name: 'Burpees', logType: 'reps', parts: ['cardio'] },
  { id: 'mountain-climber', name: 'Mountain climbers', logType: 'time', parts: ['cardio'], area: 'core' },

  // Cooldown
  { id: 'hamstring-stretch', name: 'Hamstrings rekken', logType: 'time', parts: ['cooldown'], area: 'lower', aliases: ['stretch'] },
  { id: 'quad-stretch', name: 'Bovenbenen rekken', logType: 'time', parts: ['cooldown'], area: 'lower', aliases: ['stretch', 'quadriceps'] },
  { id: 'calf-stretch', name: 'Kuiten rekken', logType: 'time', parts: ['cooldown'], area: 'lower', aliases: ['stretch'] },
  { id: 'hip-flexor-stretch', name: 'Heupbuigers rekken', logType: 'time', parts: ['cooldown'], area: 'lower', aliases: ['stretch'] },
  { id: 'chest-stretch', name: 'Borst rekken', logType: 'time', parts: ['cooldown'], area: 'upper', aliases: ['stretch'] },
  { id: 'shoulder-stretch', name: 'Schouders rekken', logType: 'time', parts: ['cooldown'], area: 'upper', aliases: ['stretch'] },
  { id: 'childs-pose', name: 'Kindhouding', logType: 'time', parts: ['cooldown'], aliases: ["child's pose", 'yoga'] },
  { id: 'breathing', name: 'Rustig ademen', logType: 'time', parts: ['cooldown'], aliases: ['ademhaling'] },
];

const byId = new Map(EXERCISES.map((exercise) => [exercise.id, exercise]));

/** Undefined when a newer version of the app saved an exercise this version doesn't know yet. */
export function findExercise(id: string): Exercise | undefined {
  return byId.get(id);
}

export function exerciseName(id: string): string {
  return findExercise(id)?.name ?? 'Onbekende oefening';
}

/** Lower case, without accents and hyphens, so "een been" finds "Op één been staan". */
function simplify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-\s]+/g, ' ')
    .trim();
}

/** Exercises whose name or aliases contain every word of the query, by name. An empty query gives them all. */
export function searchExercises(query: string): Exercise[] {
  const words = simplify(query).split(' ');
  return EXERCISES.filter((exercise) => {
    const text = simplify([exercise.name, ...(exercise.aliases ?? [])].join(' '));
    return words.every((word) => text.includes(word));
  }).sort((a, b) => a.name.localeCompare(b.name, 'nl'));
}

/** Splits exercises into those made for a part and the others. */
export function splitByPart(exercises: Exercise[], part: PartKey) {
  return {
    fitting: exercises.filter((e) => e.parts.includes(part)),
    others: exercises.filter((e) => !e.parts.includes(part)),
  };
}
