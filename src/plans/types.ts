import { Dumbbell, Flame, HeartPulse, Scale, Snowflake, Sparkles, type LucideIcon } from 'lucide-react-native';

export const NAME_MAX = 60;
export const DESCRIPTION_MAX = 300;

/** A row of public.workout_plans. */
export type Plan = {
  id: string;
  name: string;
  description: string | null;
  tags: string[];
  created_at: string;
};

export type PlanInput = Pick<Plan, 'name' | 'description' | 'tags'>;

export type PartKey = 'warmup' | 'balance' | 'skill' | 'strength' | 'cardio' | 'cooldown';

/** The fixed parts of a plan, in training order. */
export const PLAN_PARTS: { key: PartKey; label: string; icon: LucideIcon }[] = [
  { key: 'warmup', label: 'Warm-up', icon: Flame },
  { key: 'balance', label: 'Balansoefeningen', icon: Scale },
  { key: 'skill', label: 'Skill-oefeningen', icon: Sparkles },
  { key: 'strength', label: 'Krachttraining', icon: Dumbbell },
  { key: 'cardio', label: 'Cardio', icon: HeartPulse },
  { key: 'cooldown', label: 'Cooldown', icon: Snowflake },
];
