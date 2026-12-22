import { router } from 'expo-router';
import { useEffect, useRef } from 'react';

import { useProfile } from '../profile/ProfileProvider';
import { suggestUpgrade } from './rules';

/** Workouts can't be logged yet. Later: the dates of the user's logged workouts from Supabase. */
const WORKOUT_DATES: Date[] = [];

/**
 * Opens the congratulations sheet when the user has outgrown their experience level.
 * At most once per app start. Render it only once the main app is reachable.
 */
export default function ExperienceUpgradePrompt() {
  const { profile } = useProfile();
  const shown = useRef(false);

  useEffect(() => {
    const since = profile?.training_experience_since ?? profile?.onboarding_completed_at;
    if (shown.current || !profile?.training_experience || !since) return;

    const upgrade = suggestUpgrade({
      level: profile.training_experience,
      since: new Date(since),
      declined: profile.training_experience_declined ?? null,
      workoutDates: WORKOUT_DATES,
    });
    if (!upgrade) return;

    shown.current = true;
    router.push({
      pathname: '/level-up',
      params: { to: upgrade.to, weeks: upgrade.weeksTrained, perWeek: upgrade.perWeek.toFixed(1) },
    });
  }, [profile]);

  return null;
}
