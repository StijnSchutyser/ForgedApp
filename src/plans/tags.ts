import type { ExerciseArea } from '../exercises/types';
import type { PartKey, Plan } from './types';

/** Tags every user can pick. Users can add their own next to these. */
export const STANDARD_TAGS = [
  'Full body',
  'Bovenlichaam',
  'Onderlichaam',
  'Push',
  'Pull',
  'Core',
  'Kracht',
  'Cardio',
  'Interval',
  'Skill',
  'Balans',
  'Mobiliteit',
] as const;

type StandardTag = (typeof STANDARD_TAGS)[number];

/** The tags in these plans that someone made up, to choose again. */
export function ownTagsIn(plans: Pick<Plan, 'tags'>[]) {
  const standard: readonly string[] = STANDARD_TAGS;
  return plans.flatMap((p) => p.tags).filter((tag) => !standard.includes(tag));
}

export const TAG_MAX = 24;

/** What the suggestions need to know about an exercise in a plan. */
export type TaggableExercise = { part: PartKey; area?: ExerciseArea };

/** Whole words (Dutch and English) in the name or description that point to a tag. */
const WORDS: Record<StandardTag, RegExp> = {
  'Full body': /\b(full[\s-]?body|total body|(hele|volledige) lichaam|heel (het |je )?lichaam)\b/,
  Bovenlichaam:
    /\b(upper([\s-]?body)?|bovenlichaam|push|pull|chest|borst|back|rug|shoulders?|schouders?|arms?|armen|biceps|triceps|bench(press)?|bankdrukken|pull-?ups?|push-?ups?)\b/,
  Onderlichaam:
    /\b(lower([\s-]?body)?|onderlichaam|legs?([\s-]?day)?|benen|been|quads?|hamstrings?|glutes?|billen|kuiten|calves|squats?|lunges?)\b/,
  Push: /\b(push([\s-]?day)?|duwen|duwoefeningen)\b/,
  Pull: /\b(pull([\s-]?day)?|trekken|trekoefeningen)\b/,
  Core: /\b(core|abs|buik(spieren)?|planks?)\b/,
  Kracht: /\b(kracht(training)?|strength|powerlifting|5\s?x\s?5|deadlifts?)\b/,
  Cardio: /\b(cardio|conditie|hardlopen|lopen|running|run|fietsen|cycling|roeien|rowing|zone\s?2)\b/,
  Interval: /\b(intervals?|intervaltraining|hiit|tabata|emom|amrap|sprints?)\b/,
  Skill: /\b(skills?|calisthenics|handstands?|muscle-?ups?|planche|front lever)\b/,
  Balans: /\b(balans|balance|evenwicht|stabiliteit|stability)\b/,
  Mobiliteit: /\b(mobiliteit|mobility|stretch(en|ing)?|lenigheid|yoga)\b/,
};

/** Parts that say what a plan is about. Warm-up and cooldown are in most plans, so they don't. */
const PART_TAG: Partial<Record<PartKey, StandardTag>> = {
  balance: 'Balans',
  skill: 'Skill',
  strength: 'Kracht',
  cardio: 'Cardio',
};

/** An area or part counts once it holds at least this share of the exercises. */
const MIN_SHARE = 0.25;

/** Tags that fit the plan's name, description and exercises, in the order of STANDARD_TAGS. */
export function suggestTags(name: string, description: string, exercises: TaggableExercise[]): string[] {
  const text = `${name}\n${description}`.toLowerCase();
  const found = new Set<StandardTag>(STANDARD_TAGS.filter((tag) => WORDS[tag].test(text)));

  const main = exercises.filter((e) => PART_TAG[e.part]);
  for (const [part, tag] of Object.entries(PART_TAG)) {
    const count = main.filter((e) => e.part === part).length;
    if (count > 0 && count / main.length >= MIN_SHARE) found.add(tag);
  }

  const withArea = main.filter((e) => e.area);
  const trains = (area: TaggableExercise['area']) => {
    const count = withArea.filter((e) => e.area === area).length;
    return count > 0 && count / withArea.length >= MIN_SHARE;
  };
  if (trains('upper')) found.add('Bovenlichaam');
  if (trains('lower')) found.add('Onderlichaam');
  if (trains('core')) found.add('Core');

  // Both halves together are a full body plan.
  if (found.has('Bovenlichaam') && found.has('Onderlichaam')) found.add('Full body');
  if (found.has('Full body')) {
    found.delete('Bovenlichaam');
    found.delete('Onderlichaam');
  }
  return STANDARD_TAGS.filter((tag) => found.has(tag));
}

/** Finds a tag regardless of capitals, so "full body" doesn't become a second "Full body". */
export function findTag(tags: readonly string[], tag: string) {
  return tags.find((t) => t.toLowerCase() === tag.toLowerCase());
}
