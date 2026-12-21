import {
  BicepsFlexed,
  Dumbbell,
  Flame,
  Footprints,
  Leaf,
  PersonStanding,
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
  >
>;

/** What the onboarding flow collects. null means "rather not say" or "don't know". */
export type OnboardingAnswers = {
  gender: Gender | null;
  age: number | null;
  heightCm: number;
  weightKg: number | null;
  unitSystem: UnitSystem;
  goals: GoalKey[];
};

export const GOALS: { key: GoalKey; label: string; icon: LucideIcon }[] = [
  { key: 'lose_weight', label: 'Gewicht verliezen', icon: Flame },
  { key: 'build_muscle', label: 'Spiermassa opbouwen', icon: Dumbbell },
  { key: 'get_stronger', label: 'Sterker worden', icon: BicepsFlexed },
  { key: 'improve_endurance', label: 'Conditie verbeteren', icon: Footprints },
  { key: 'improve_mobility', label: 'Lenigheid en mobiliteit', icon: PersonStanding },
  { key: 'stay_healthy', label: 'Fit en gezond blijven', icon: Leaf },
];
