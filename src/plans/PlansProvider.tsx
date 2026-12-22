import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { fetchPlans } from './plansApi';
import type { Plan } from './types';

type PlansState = {
  /** null until the plans are loaded. */
  plans: Plan[] | null;
  /** True when the last attempt to load failed. */
  failed: boolean;
  refresh: () => Promise<void>;
};

const PlansContext = createContext<PlansState>({ plans: null, failed: false, refresh: async () => {} });

/** The signed-in user's plans, shared by the Schema's tab and the plan editor. */
export function PlansProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // Remembers whose plans these are, so another account never sees them.
  const [loaded, setLoaded] = useState<{ userId: string; plans: Plan[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++latest.current;
    setFailed(false);
    if (!userId) return setLoaded(null);
    try {
      const plans = await fetchPlans();
      if (request === latest.current) setLoaded({ userId, plans });
    } catch {
      if (request === latest.current) setFailed(true);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const plans = loaded && loaded.userId === userId ? loaded.plans : null;
  return <PlansContext.Provider value={{ plans, failed, refresh }}>{children}</PlansContext.Provider>;
}

export function usePlans() {
  return useContext(PlansContext);
}
