import { supabase } from '../lib/supabase';
import type { OnboardingAnswers, Profile } from './types';

const COLUMNS = 'id, gender, age, height_cm, weight_kg, unit_system, goals, onboarding_completed_at';

/** Returns null when the user has no profile yet (first login). */
export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select(COLUMNS)
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  // numeric columns come back as strings; convert them to numbers.
  return {
    ...data,
    height_cm: data.height_cm === null ? null : Number(data.height_cm),
    weight_kg: data.weight_kg === null ? null : Number(data.weight_kg),
  } as Profile;
}

export async function saveOnboarding(userId: string, answers: OnboardingAnswers) {
  const { error } = await supabase.from('profiles').upsert({
    id: userId,
    gender: answers.gender,
    age: answers.age,
    height_cm: answers.heightCm,
    weight_kg: answers.weightKg,
    unit_system: answers.unitSystem,
    goals: answers.goals,
    onboarding_completed_at: new Date().toISOString(),
  });
  if (error) throw error;
}
