import { useFocusEffect } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { fetchClient, fetchClients, fetchSignals } from './proApi';
import { savedMode } from './ProProvider';
import { keepSeen, readSeen, signalsOf, type ClientSignals, type Signal } from './signals';
import type { Client, ClientDetails } from './types';

type ClientsState = {
  /** null until the clients are loaded. */
  clients: Client[] | null;
  /** True when the last attempt to load failed. */
  failed: boolean;
  refresh: () => Promise<void>;
  /** Clients that were opened, by id; null for one that isn't linked (any more). */
  details: Record<string, ClientDetails | null>;
  loadDetails: (clientId: string) => Promise<void>;
  /** What clients reported that the trainer hasn't seen yet, by client. */
  news: Record<string, Signal[]>;
  /** The trainer has the page of this client open, where all of it is shown. */
  markSeen: (clientId: string, signals: Signal[]) => void;
};

const ClientsContext = createContext<ClientsState>({
  clients: null,
  failed: false,
  refresh: async () => {},
  details: {},
  loadDetails: async () => {},
  news: {},
  markSeen: () => {},
});

type Lists = Pick<ClientsState, 'clients' | 'details'> & { signals: ClientSignals[] };

const EMPTY: Lists = { clients: null, details: {}, signals: [] };

/** The trainer's clients, shared by the list and the screens of one client. Loads when a screen asks for it, and at app start. */
export function ClientsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // Remembers whose clients these are, so another account never sees them.
  const [loaded, setLoaded] = useState<Lists & { userId: string | null }>({
    ...EMPTY,
    userId: null,
  });
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);
  /** The request whose clients are on screen. */
  const shown = useRef(0);

  const keep = useCallback(
    (update: (now: Lists) => Partial<Lists>) =>
      setLoaded((now) => {
        const own = now.userId === userId ? now : { ...EMPTY, userId };
        return { ...own, ...update(own) };
      }),
    [userId],
  );

  const refresh = useCallback(async () => {
    const request = ++latest.current;
    setFailed(false);
    try {
      // The list is worth showing without the signals too.
      const [clients, signals] = await Promise.all([fetchClients(), fetchSignals().catch(() => null)]);
      // An answer to an earlier request is fine until a newer one is there.
      if (request < shown.current) return;
      shown.current = request;
      keep((now) => ({ clients, signals: signals ?? now.signals }));
    } catch {
      if (request === latest.current) setFailed(true);
    }
  }, [keep]);

  // Opening on the professional side: load the clients together with the profile, not after it.
  useEffect(() => {
    if (userId && savedMode(userId) === 'pro') refresh();
  }, [userId, refresh]);

  const loadDetails = useCallback(
    async (clientId: string) => {
      const client = await fetchClient(clientId);
      keep((now) => ({ details: { ...now.details, [clientId]: client } }));
    },
    [keep],
  );

  const { clients, details, signals } = loaded.userId === userId ? loaded : EMPTY;

  const [seen, setSeen] = useState(() => ({ userId, byClient: userId ? readSeen(userId) : {} }));
  if (seen.userId !== userId) setSeen({ userId, byClient: userId ? readSeen(userId) : {} });

  const markSeen = useCallback(
    (clientId: string, shownNow: Signal[]) => {
      if (!userId) return;
      const byClient = readSeen(userId);
      const ids = shownNow.map(({ id }) => id);
      if (ids.every((id) => byClient[clientId]?.includes(id))) return;
      // Only what still counts, so this doesn't grow forever.
      const next = { ...byClient, [clientId]: ids };
      keepSeen(userId, next);
      setSeen({ userId, byClient: next });
    },
    [userId],
  );

  const news = Object.fromEntries(
    signals.map((client) => [
      client.client_id,
      signalsOf(client).filter(({ id }) => !seen.byClient[client.client_id]?.includes(id)),
    ]),
  );
  return (
    <ClientsContext.Provider value={{ clients, failed, refresh, details, loadDetails, news, markSeen }}>
      {children}
    </ClientsContext.Provider>
  );
}

export function useClients() {
  return useContext(ClientsContext);
}

/** One client; undefined while loading. Loads again on every visit: the client trains and changes plans too. */
export function useClient(clientId: string) {
  const { details, loadDetails } = useClients();
  const [failed, setFailed] = useState(false);
  // Until then, client can be what an earlier screen loaded.
  const [fresh, setFresh] = useState(false);

  const refresh = useCallback(async () => {
    setFailed(false);
    try {
      await loadDetails(clientId);
      setFresh(true);
    } catch {
      setFailed(true);
    }
  }, [clientId, loadDetails]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  return { client: details[clientId], fresh, failed, refresh };
}
