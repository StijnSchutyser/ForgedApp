import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useAuth } from '../auth/AuthProvider';
import { usePlans } from '../plans/PlansProvider';
import type { Plan } from '../plans/types';
import { fetchTrainers } from '../pro/proApi';
import { useNotifications } from './NotificationsProvider';

/** How often to look for new plans while the app is open. */
const CHECK_MS = 60_000;
/** On a phone that hasn't kept track yet, older plans than this aren't news. */
const NEWS_MS = 7 * 24 * 60 * 60 * 1000;

const seenKey = (userId: string) => `forged.trainerPlans.${userId}`;

/** The trainer's plans that weren't there before. Remembers them, so each one is news only once. */
function takeNewPlans(plans: Plan[], userId: string) {
  const fromTrainer = plans.filter((p) => p.trainer_id);
  const saved = localStorage.getItem(seenKey(userId));
  const seen = saved ? (JSON.parse(saved) as string[]) : null;
  localStorage.setItem(seenKey(userId), JSON.stringify(fromTrainer.map((p) => p.id)));
  return fromTrainer.filter((p) => (seen ? !seen.includes(p.id) : Date.now() - Date.parse(p.created_at) < NEWS_MS));
}

/**
 * Tells the user that their trainer sent a plan. Looks when the app opens or comes back, and every
 * minute while it is open. While the app is closed nothing arrives: that needs push from a server.
 */
export default function TrainerPlanNotifier() {
  const { session } = useAuth();
  const { plans, refresh } = usePlans();
  const { notify } = useNotifications();
  const userId = session?.user.id;

  useEffect(() => {
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') refresh();
    }, CHECK_MS);
    return () => {
      appState.remove();
      clearInterval(timer);
    };
  }, [refresh]);

  useEffect(() => {
    if (!plans || !userId) return;
    const fresh = takeNewPlans(plans, userId);
    if (fresh.length === 0) return;
    (async () => {
      // Without the names it is still worth telling.
      const trainers = await fetchTrainers().catch(() => []);
      for (const plan of fresh) {
        const trainer = trainers.find((t) => t.trainer_id === plan.trainer_id)?.name ?? 'Je Personal Trainer';
        await notify({
          kind: 'plan',
          title: 'Nieuw schema van je Personal Trainer',
          body: `${trainer} stuurde je “${plan.name}”.`,
          href: `/plan/${plan.id}`,
        });
      }
    })();
  }, [plans, userId, notify]);

  return null;
}
