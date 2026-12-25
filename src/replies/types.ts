export const REPLY_MAX = 500;

/** A row of public.workout_replies: what a trainer wrote back on a workout. One per workout and trainer. */
export type Reply = {
  id: string;
  workout_id: string;
  /** Null once the trainer deleted their account. */
  trainer_id: string | null;
  trainer_name: string | null;
  message: string;
  /** Changes when the trainer changes the text. */
  sent_at: string;
};
