import {
  BicepsFlexed,
  Dumbbell,
  Flame,
  Footprints,
  Leaf,
  PersonStanding,
  Sprout,
  Trophy,
  type LucideIcon,
} from 'lucide-react-native';

export type Gender = 'female' | 'male';
export type UnitSystem = 'metric' | 'imperial';
export type Language = 'nl' | 'en';

export const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'nl', label: 'Nederlands' },
  { value: 'en', label: 'English' },
];

export type GoalKey =
  | 'lose_weight'
  | 'build_muscle'
  | 'get_stronger'
  | 'improve_endurance'
  | 'improve_mobility'
  | 'stay_healthy';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

/** One row of the public.profiles table. */
export type Profile = {
  id: string;
  gender: Gender | null;
  age: number | null;
  height_cm: number | null;
  weight_kg: number | null;
  unit_system: UnitSystem;
  goals: GoalKey[];
  onboarding_completed_at: string | null;
  // Added by the profile_settings migration; undefined until that SQL has run.
  first_name?: string | null;
  last_name?: string | null;
  avatar_url?: string | null;
  language?: Language;
  // Added by the training_experience migration; empty for profiles from before that question.
  training_experience?: ExperienceLevel | null;
  // Added by the experience_progress migration.
  /** When the current level was set. */
  training_experience_since?: string | null;
  /** Highest level the user turned down when the app suggested it. */
  training_experience_declined?: 'intermediate' | 'advanced' | null;
  // Added by the weekly_goal migration; empty for profiles from before that question.
  /** Days a week the user wants to train, 1 to 7. */
  weekly_goal?: number | null;
};

/** Fields the profile and settings screens may change. */
export type ProfileUpdate = Partial<
  Pick<
    Profile,
    | 'gender'
    | 'age'
    | 'height_cm'
    | 'weight_kg'
    | 'unit_system'
    | 'goals'
    | 'first_name'
    | 'last_name'
    | 'avatar_url'
    | 'language'
    | 'training_experience'
    | 'training_experience_since'
    | 'training_experience_declined'
    | 'weekly_goal'
  >
>;

/** What the onboarding flow collects. null means the user skipped it. */
export type OnboardingAnswers = {
  firstName: string;
  lastName: string;
  gender: Gender | null;
  age: number | null;
  heightCm: number | null;
  weightKg: number | null;
  unitSystem: UnitSystem;
  experience: ExperienceLevel | null;
  goals: GoalKey[];
  weeklyGoal: number;
};

export const EXPERIENCE_LEVELS: {
  key: ExperienceLevel;
  label: string;
  years: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    key: 'beginner',
    label: 'Beginner',
    years: '0 tot 1 jaar ervaring',
    description: 'Je begint net, of je traint af en toe: maximaal 1 keer per week.',
    icon: Sprout,
  },
  {
    key: 'intermediate',
    label: 'Gemiddeld',
    years: '1 tot 3 jaar ervaring',
    description: 'Je traint 2 tot 3 keer per week.',
    icon: Dumbbell,
  },
  {
    key: 'advanced',
    label: 'Gevorderd',
    years: 'Meer dan 3 jaar ervaring',
    description: 'Je traint consistent, 3 keer per week of meer.',
    icon: Trophy,
  },
];

export const GOALS: { key: GoalKey; label: string; icon: LucideIcon }[] = [
  { key: 'lose_weight', label: 'Gewicht verliezen', icon: Flame },
  { key: 'build_muscle', label: 'Spiermassa opbouwen', icon: Dumbbell },
  { key: 'get_stronger', label: 'Sterker worden', icon: BicepsFlexed },
  { key: 'improve_endurance', label: 'Conditie verbeteren', icon: Footprints },
  { key: 'improve_mobility', label: 'Lenigheid en mobiliteit', icon: PersonStanding },
  { key: 'stay_healthy', label: 'Fit en gezond blijven', icon: Leaf },
];
