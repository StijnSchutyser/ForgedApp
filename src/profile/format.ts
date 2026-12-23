import { cmToInches, formatFeetInches, formatKg, kgToLb } from '../onboarding/units';
import { EXPERIENCE_LEVELS, GOALS, LANGUAGES, type Profile } from './types';

// Turns profile values into readable Dutch text for the profile and settings screens.

export function displayName(profile: Profile | null, fallback: string) {
  const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ');
  return name || fallback;
}

export function initials(name: string) {
  const parts = name.replace(/@.*/, '').split(/[\s._-]+/).filter(Boolean);
  return (parts[0]?.[0] ?? '?').toUpperCase() + (parts[1]?.[0] ?? '').toUpperCase();
}

export function genderText(profile: Profile) {
  if (profile.gender === 'female') return 'Vrouw';
  if (profile.gender === 'male') return 'Man';
  return 'Niet opgegeven';
}

export function ageText(profile: Profile) {
  return profile.age === null ? 'Niet opgegeven' : `${profile.age} jaar`;
}

export function heightText(profile: Profile) {
  if (profile.height_cm === null) return 'Niet opgegeven';
  return profile.unit_system === 'imperial'
    ? formatFeetInches(cmToInches(profile.height_cm))
    : `${Math.round(profile.height_cm)} cm`;
}

export function weightText(profile: Profile) {
  if (profile.weight_kg === null) return 'Niet opgegeven';
  return profile.unit_system === 'imperial'
    ? `${kgToLb(profile.weight_kg)} lb`
    : `${formatKg(profile.weight_kg)} kg`;
}

export function experienceText(profile: Profile) {
  return EXPERIENCE_LEVELS.find((l) => l.key === profile.training_experience)?.label ?? 'Niet opgegeven';
}

export function goalsText(profile: Profile) {
  const labels = GOALS.filter((g) => profile.goals.includes(g.key)).map((g) => g.label);
  return labels.join(', ') || '–';
}

export function weeklyGoalText(profile: Profile) {
  return profile.weekly_goal ? timesPerWeek(profile.weekly_goal) : 'Instellen';
}

export function timesPerWeek(days: number) {
  return `${days} ${days === 1 ? 'dag' : 'dagen'} per week`;
}

export function languageText(profile: Profile | null) {
  return LANGUAGES.find((l) => l.value === (profile?.language ?? 'nl'))?.label ?? 'Nederlands';
}
