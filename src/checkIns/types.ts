// The questions around a workout, for clients of a personal trainer. Saved answers keep the keys, so
// change a text freely but never a key.

export const FEELINGS = [
  { key: 'energetic', label: 'Veel energie, zin om te trainen' },
  { key: 'normal', label: 'Normaal, zoals altijd' },
  { key: 'tired', label: 'Moe, maar toch gekomen' },
  { key: 'sick', label: 'Beetje ziek of verkouden' },
  { key: 'stressed', label: 'Gestrest of hoofd vol' },
  { key: 'sore', label: 'Spierpijn van een vorige workout' },
  { key: 'pain', label: 'Pijntje of ongemak' },
] as const;

export const RESULTS = [
  { key: 'better', label: 'Beter dan verwacht, ik voelde me sterk' },
  { key: 'expected', label: 'Zoals verwacht' },
  { key: 'harder', label: 'Zwaarder dan verwacht, maar alles gedaan' },
  { key: 'reduced', label: 'Gas teruggenomen of een oefening overgeslagen' },
] as const;

/** The open questions after the workout, in order. */
export const OPEN_QUESTIONS = [
  { key: 'went_well', label: 'Wat ging goed?' },
  { key: 'was_hard', label: 'Wat was zwaar of lastig?' },
  { key: 'pain', label: 'Pijn of ongemak tijdens of na de workout?' },
  { key: 'for_trainer', label: 'Vragen of opmerkingen voor je Personal Trainer' },
] as const;

export type Feeling = (typeof FEELINGS)[number]['key'];
export type Result = (typeof RESULTS)[number]['key'];
type OpenQuestion = (typeof OPEN_QUESTIONS)[number]['key'];

export const ENERGY_MAX = 5;
export const EFFORT_MAX = 10;
export const ANSWER_MAX = 500;

/** Saved as the answer about pain when that is all the client said. */
export const PAIN_YES = 'Ja';
export const PAIN_NO = 'Nee';

/** Before the workout. null = not answered. */
export type CheckIn = {
  feelings: Feeling[];
  /** Where it hurts; only with the feeling "pain". */
  pain_where: string | null;
  /** 1 (empty) to 5 (top fit). */
  energy: number | null;
  sleep_hours: number | null;
  /** Ate in the 2 to 3 hours before the workout. */
  ate: boolean | null;
};

/** After the workout. null = not answered. */
export type Review = {
  result: Result | null;
  /** 1 (very light) to 10 (nothing left). */
  effort: number | null;
  energy: number | null;
} & Record<OpenQuestion, string | null>;

/** The answers while they are being filled in: text stays as it is typed. */
export type CheckInDraft = Omit<CheckIn, 'pain_where' | 'sleep_hours'> & { pain_where: string; sleep: string };
export type ReviewDraft = Omit<Review, OpenQuestion> &
  Record<OpenQuestion, string> & {
    /** Was there pain? Then `pain` says where. Missing or null = not answered. */
    hadPain?: boolean | null;
  };
