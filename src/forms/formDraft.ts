import type { Answers, FormKey } from './questions';

/** A form that isn't sent yet, and the part that was open. Kept on this device only. */
export type FormDraft = { answers: Answers; step: number };

const keyOf = (userId: string, form: FormKey) => `forged.form.${form}.${userId}`;

export function readFormDraft(userId: string, form: FormKey): FormDraft | null {
  const saved = localStorage.getItem(keyOf(userId, form));
  return saved ? (JSON.parse(saved) as FormDraft) : null;
}

export function saveFormDraft(userId: string, form: FormKey, draft: FormDraft) {
  localStorage.setItem(keyOf(userId, form), JSON.stringify(draft));
}

export function clearFormDraft(userId: string, form: FormKey) {
  localStorage.removeItem(keyOf(userId, form));
}
