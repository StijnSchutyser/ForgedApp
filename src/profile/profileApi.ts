import { File } from 'expo-file-system';

import { supabase } from '../lib/supabase';
import type { ExperienceLevel, OnboardingAnswers, Profile, ProfileUpdate } from './types';

/** Returns null when the user has no profile yet (first login). */
export async function fetchProfile(userId: string): Promise<Profile | null> {
  // select('*') keeps working when newer columns don't exist yet.
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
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
    first_name: answers.firstName.trim() || null,
    last_name: answers.lastName.trim() || null,
    gender: answers.gender,
    age: answers.age,
    height_cm: answers.heightCm,
    weight_kg: answers.weightKg,
    unit_system: answers.unitSystem,
    ...experienceChange(answers.experience),
    goals: answers.goals,
    weekly_goal: answers.weeklyGoal,
    onboarding_completed_at: new Date().toISOString(),
  });
  if (error) throw error;
}

/** Changes for a new experience level: progress towards the next one starts counting from now. */
export function experienceChange(level: ExperienceLevel | null) {
  return {
    training_experience: level,
    training_experience_since: new Date().toISOString(),
    training_experience_declined: null,
  };
}

export async function updateProfile(userId: string, changes: ProfileUpdate) {
  const { error } = await supabase.from('profiles').update(changes).eq('id', userId);
  if (error) throw error;
}

/** Uploads a photo from the device to avatars/<user id>/avatar and saves its URL. */
export async function uploadAvatar(userId: string, localUri: string, mimeType = 'image/jpeg') {
  const extension = mimeType.split('/')[1] ?? 'jpg';
  const path = `${userId}/avatar.${extension}`;
  const bytes = await new File(localUri).arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(path, bytes, { contentType: mimeType, upsert: true });
  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  // The ?v= part makes the app load the new photo instead of a cached old one.
  await updateProfile(userId, { avatar_url: `${data.publicUrl}?v=${Date.now()}` });
}

/** Deletes every photo in avatars/<user id>/; there can be more than one, e.g. a .jpeg and a .png. */
export async function deleteAvatarFiles(userId: string) {
  const avatars = supabase.storage.from('avatars');
  const { data: files, error: listError } = await avatars.list(userId);
  if (listError) throw listError;
  if (!files || files.length === 0) return;
  const { error } = await avatars.remove(files.map((file) => `${userId}/${file.name}`));
  if (error) throw error;
}

/** Back to initials. The files go first: if that fails the photo stays, so the user can try again. */
export async function removeAvatar(userId: string) {
  await deleteAvatarFiles(userId);
  await updateProfile(userId, { avatar_url: null });
}
