import type { SubmittedForm } from '../forms/formsApi';
import type { Plan } from '../plans/types';
import type { Reply } from '../replies/types';
import type { Report } from '../reports/types';
import type { Profile } from '../profile/types';
import type { Workout } from '../workouts/types';

export const BUSINESS_NAME_MAX = 60;

/** Which side of the app is open: the user's own workouts, or their clients. */
export type Mode = 'personal' | 'pro';

/** A row of public.pro_accounts. */
export type ProAccount = {
  business_name: string | null;
  /** The subscription; only the server can change it. */
  plan: string;
  created_at: string;
};

/** A trainer the user is linked to. */
export type Trainer = {
  trainer_id: string;
  name: string | null;
  avatar_url: string | null;
  linked_at: string;
};

/** A client in the trainer's list. */
export type Client = {
  client_id: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  weekly_goal: number | null;
  last_workout_at: string | null;
  /** When the workouts of the last eight days started. */
  recent_workouts: string[];
};

/** What a trainer sees of a client. The same list is on the client's screen (link-trainer.tsx). */
export type ClientDetails = {
  profile: Pick<
    Profile,
    | 'first_name'
    | 'last_name'
    | 'avatar_url'
    | 'gender'
    | 'age'
    | 'height_cm'
    | 'weight_kg'
    | 'training_experience'
    | 'goals'
    | 'weekly_goal'
  >;
  plans: Plan[];
  /** Newest first. */
  workouts: Workout[];
  /** Added by the client_forms migration; missing until that SQL has run. */
  forms?: SubmittedForm[];
  /** The reports the trainer sent, newest first. Missing until the client_reports SQL has run. */
  reports?: Report[];
  /** What the trainer wrote back on workouts. Missing until the workout_replies SQL has run. */
  replies?: Reply[];
};

export type LinkCode = { code: string; expires_at: string };

/** What the subscription is called on screen. */
export function planText(account: ProAccount) {
  return account.plan === 'early_access' ? 'Vroege toegang' : account.plan;
}
