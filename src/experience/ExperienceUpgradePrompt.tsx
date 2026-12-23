import { router, usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';

import { usePro } from '../pro/ProProvider';
import { useProfile } from '../profile/ProfileProvider';
import { useWorkouts } from '../workouts/WorkoutsProvider';
import { suggestUpgrade } from './rules';

/** Only opens on top of these, and on the side of the user's own training, so it never interrupts a workout or something being edited. */
const TABS = ['/', '/plans', '/progress', '/profile'];

/**
 * Opens the congratulations sheet when the user has outgrown their experience level.
 * At most once per app start. Render it only once the main app is reachable.
 */
export default function ExperienceUpgradePrompt() {
  const { profile } = useProfile();
  const { workouts } = useWorkouts();
  const { mode } = usePro();
  const pathname = usePathname();
  const onTab = mode === 'personal' && TABS.includes(pathname);
  const shown = useRef(false);

  useEffect(() => {
    const since = profile?.training_experience_since ?? profile?.onboarding_completed_at;
    if (shown.current || !onTab || !workouts || !profile?.training_experience || !since) return;

    const upgrade = suggestUpgrade({
      level: profile.training_experience,
      since: new Date(since),
      declined: profile.training_experience_declined ?? null,
      workoutDates: workouts.map((w) => new Date(w.started_at)),
    });
    if (!upgrade) return;

    shown.current = true;
    router.push({
      pathname: '/level-up',
      params: { to: upgrade.to, weeks: upgrade.weeksTrained, perWeek: upgrade.perWeek.toFixed(1) },
    });
  }, [profile, workouts, onTab]);

  return null;
}
