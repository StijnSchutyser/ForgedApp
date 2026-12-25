import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { keepSaved, readSaved, useRetry } from '../lib/saved';
import { newestFirst } from './stats';
import type { Workout } from './types';
import { fetchWorkouts } from './workoutsApi';

type WorkoutsState = {
  /** Newest first; null until the workouts are loaded. */
  workouts: Workout[] | null;
  /** True when the last attempt to load failed. */
  failed: boolean;
  refresh: () => Promise<void>;
  /** Shows a workout that was just saved, without loading everything again. */
  add: (workout: Workout) => void;
  remove: (id: string) => void;
};

const WorkoutsContext = createContext<WorkoutsState>({
  workouts: null,
  failed: false,
  refresh: async () => {},
  add: () => {},
  remove: () => {},
});

type Loaded = { userId: string | null; workouts: Workout[] | null };

/** What is kept on this device, until Supabase answers. */
const start = (userId: string | null): Loaded => ({ userId, workouts: readSaved<Workout[]>('workouts', userId) ?? null });

/** The signed-in user's saved workouts, shared by Home, Voortgang and the level suggestion. */
export function WorkoutsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // Remembers whose workouts these are, so another account never sees them.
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
      const workouts = await fetchWorkouts();
      if (request !== latest.current) return;
      keepSaved('workouts', userId, workouts);
      setLoaded({ userId, workouts });
    } catch {
      if (request === latest.current) setFailed(true);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);
  useRetry(failed, refresh);

  const workouts = loaded.userId === userId ? loaded.workouts : null;

  /** Changes the list on screen. When nothing was loaded yet, load it all instead. */
  function change(update: (workouts: Workout[]) => Workout[]) {
    if (!workouts || !userId) return void refresh();
    latest.current++; // A load that is still running doesn't know about this change.
    setLoaded((now) => {
      const changed = newestFirst(update(now.workouts ?? []));
      keepSaved('workouts', userId, changed);
      return { userId, workouts: changed };
    });
  }

  const add = (workout: Workout) => change((all) => [workout, ...all.filter((w) => w.id !== workout.id)]);
  const remove = (id: string) => change((all) => all.filter((w) => w.id !== id));

  return (
    <WorkoutsContext.Provider value={{ workouts, failed, refresh, add, remove }}>{children}</WorkoutsContext.Provider>
  );
}

export function useWorkouts() {
  return useContext(WorkoutsContext);
}
