import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { fetchReplies } from './repliesApi';
import type { Reply } from './types';

type RepliesState = {
  /** Newest first; null until they are loaded. */
  replies: Reply[] | null;
  refresh: () => Promise<void>;
};

const RepliesContext = createContext<RepliesState>({ replies: null, refresh: async () => {} });

/** What trainers wrote back on the user's workouts, for the workout itself and the notifications. */
export function RepliesProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // Remembers whose replies these are, so another account never sees them.
  const [loaded, setLoaded] = useState<{ userId: string; replies: Reply[] } | null>(null);
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++latest.current;
    if (!userId) return setLoaded(null);
    // Without an answer, the ones that are there stay.
    const replies = await fetchReplies().catch(() => null);
    if (replies && request === latest.current) setLoaded({ userId, replies });
  }, [userId]);

  const replies = loaded && loaded.userId === userId ? loaded.replies : null;
  return <RepliesContext.Provider value={{ replies, refresh }}>{children}</RepliesContext.Provider>;
}

export function useReplies() {
  return useContext(RepliesContext);
}
