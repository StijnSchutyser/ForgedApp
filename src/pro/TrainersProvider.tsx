import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { useAuth } from '../auth/AuthProvider';
import { fetchTrainers } from './proApi';
import type { Trainer } from './types';

type TrainersState = {
  /** The trainers the user is linked to; empty for who has none. */
  trainers: Trainer[];
  refresh: () => Promise<void>;
};

const TrainersContext = createContext<TrainersState>({ trainers: [], refresh: async () => {} });

const storageKey = (userId: string) => `forged.trainers.${userId}`;

function read(userId: string | null): Trainer[] {
  if (!userId) return [];
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId)) ?? '[]');
  } catch {
    return [];
  }
}

/**
 * The user's personal trainers. Kept on the device, so a workout can start right away, also without
 * a connection. Looks again when the app opens or comes back: a trainer can end the link too.
 */
export function TrainersProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [state, setState] = useState(() => ({ userId, trainers: read(userId) }));

  // Another account signed in: switch to their trainers before anything is drawn.
  if (state.userId !== userId) setState({ userId, trainers: read(userId) });

  const refresh = useCallback(async () => {
    if (!userId) return;
    // Without an answer, go on with what is known.
    const trainers = await fetchTrainers().catch(() => null);
    if (!trainers) return;
    localStorage.setItem(storageKey(userId), JSON.stringify(trainers));
    setState((now) => (now.userId === userId ? { userId, trainers } : now));
  }, [userId]);

  useEffect(() => {
    refresh();
    const appState = AppState.addEventListener('change', (next) => {
      if (next === 'active') refresh();
    });
    return () => appState.remove();
  }, [refresh]);

  return (
    <TrainersContext.Provider value={{ trainers: state.userId === userId ? state.trainers : [], refresh }}>
      {children}
    </TrainersContext.Provider>
  );
}

export function useTrainers() {
  return useContext(TrainersContext);
}
