import { createContext, useContext, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '../auth/AuthProvider';
// Importing supabase installs the global localStorage (backed by expo-sqlite).
import '../lib/supabase';
import type { Draft } from './types';

type DraftState = {
  /** The workout that is going on; null when there is none. */
  draft: Draft | null;
  /** Starts, changes or (with null) clears the workout. Kept on the device right away. */
  setDraft: (draft: Draft | null | ((now: Draft | null) => Draft | null)) => void;
};

const DraftContext = createContext<DraftState>({ draft: null, setDraft: () => {} });

/** Per account, so someone else on this phone never continues your workout. */
const storageKey = (userId: string) => `forged.workout-draft.${userId}`;

function read(userId: string | null): Draft | null {
  if (!userId) return null;
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId)) ?? 'null');
  } catch {
    return null;
  }
}

/** Keeps the workout that is going on, also when the app closes halfway. */
export function DraftProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [state, setState] = useState(() => ({ userId, draft: read(userId) }));

  // Another account signed in: switch to their workout before anything is drawn.
  if (state.userId !== userId) setState({ userId, draft: read(userId) });

  // Always the newest version, so two quick changes after each other don't undo one another.
  const latest = useRef(state);
  if (latest.current.userId !== userId) latest.current = { userId, draft: read(userId) };

  const setDraft: DraftState['setDraft'] = (next) => {
    if (!userId) return;
    const draft = typeof next === 'function' ? next(latest.current.draft) : next;
    latest.current = { userId, draft };
    setState({ userId, draft });
    if (draft) localStorage.setItem(storageKey(userId), JSON.stringify(draft));
    else localStorage.removeItem(storageKey(userId));
  };

  return (
    <DraftContext.Provider value={{ draft: state.userId === userId ? state.draft : null, setDraft }}>
      {children}
    </DraftContext.Provider>
  );
}

export function useDraft() {
  return useContext(DraftContext);
}
