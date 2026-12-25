import type { CheckIn, CheckInDraft, Review, ReviewDraft } from './types';

// From what was typed to the answers that are saved. No screens in here.

export const EMPTY_CHECK_IN: CheckInDraft = { feelings: [], pain_where: '', energy: null, sleep: '', ate: null };
export const EMPTY_REVIEW: ReviewDraft = {
  result: null,
  effort: null,
  energy: null,
  went_well: '',
  was_hard: '',
  pain: '',
  for_trainer: '',
};

/** "7,5" -> 7.5. null when it is empty or can't be a night's sleep. */
export function parseSleep(text: string): number | null {
  const clean = text.trim().replace(',', '.');
  if (!/^\d+\.?\d*$|^\.\d+$/.test(clean)) return null;
  const hours = Number(clean);
  return hours <= 24 ? Math.round(hours * 100) / 100 : null;
}

/** null when nothing was filled in: the same as skipping. */
export function toCheckIn(draft: CheckInDraft): CheckIn | null {
  const { feelings, energy, ate } = draft;
  const sleep_hours = parseSleep(draft.sleep);
  if (!feelings.length && energy === null && ate === null && sleep_hours === null) return null;
  return {
    feelings,
    pain_where: (feelings.includes('pain') && draft.pain_where.trim()) || null,
    energy,
    sleep_hours,
    ate,
  };
}

export function toReview(draft: ReviewDraft): Review | null {
  const review: Review = {
    result: draft.result,
    effort: draft.effort,
    energy: draft.energy,
    went_well: draft.went_well.trim() || null,
    was_hard: draft.was_hard.trim() || null,
    pain: draft.pain.trim() || null,
    for_trainer: draft.for_trainer.trim() || null,
  };
  return Object.values(review).some((answer) => answer !== null) ? review : null;
}
