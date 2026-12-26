import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { keepSaved, readSaved, useRetry } from '../lib/saved';
import { fetchPlans, toPlanExercise } from './plansApi';
import type { Plan } from './types';

type PlansState = {
  /** null until the plans are loaded. */
  plans: Plan[] | null;
  /** True when the last attempt to load failed. */
  failed: boolean;
  refresh: () => Promise<void>;
};

const PlansContext = createContext<PlansState>({ plans: null, failed: false, refresh: async () => {} });

type Loaded = { userId: string | null; plans: Plan[] | null };

/** What is kept on this device, until Supabase answers. */
const start = (userId: string | null): Loaded => ({
  userId,
  plans: readSaved<Plan[]>('plans', userId)?.map((plan) => ({ ...plan, exercises: plan.exercises.map(toPlanExercise) })) ?? null,
});

/** The signed-in user's plans, shared by the Schema's tab and the plan editor. */
export function PlansProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // Remembers whose plans these are, so another account never sees them.
  const [loaded, setLoaded] = useState(() => start(userId));
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);

  // Another account signed in: switch before anything is drawn.
  if (loaded.userId !== userId) setLoaded(start(userId));

  const refresh = useCallback(async () => {
    const request = ++latest.current;
    setFailed(false);
    if (!userId) return;
    try {
      const plans = await fetchPlans();
      if (request !== latest.current) return;
      keepSaved('plans', userId, plans);
      setLoaded({ userId, plans });
    } catch {
      if (request === latest.current) setFailed(true);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);
  useRetry(failed, refresh);

  const plans = loaded.userId === userId ? loaded.plans : null;
  return <PlansContext.Provider value={{ plans, failed, refresh }}>{children}</PlansContext.Provider>;
}

export function usePlans() {
  return useContext(PlansContext);
}
