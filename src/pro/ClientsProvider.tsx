import { useFocusEffect } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { fetchClient, fetchClients } from './proApi';
import { savedMode } from './ProProvider';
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
};

const ClientsContext = createContext<ClientsState>({
  clients: null,
  failed: false,
  refresh: async () => {},
  details: {},
  loadDetails: async () => {},
});

const EMPTY = { clients: null, details: {} };

/** The trainer's clients, shared by the list and the screens of one client. Loads when a screen asks for it, and at app start. */
export function ClientsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // Remembers whose clients these are, so another account never sees them.
  const [loaded, setLoaded] = useState<Pick<ClientsState, 'clients' | 'details'> & { userId: string | null }>({
    ...EMPTY,
    userId: null,
  });
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);
  /** The request whose clients are on screen. */
  const shown = useRef(0);

  const keep = useCallback(
    (update: (now: Pick<ClientsState, 'clients' | 'details'>) => Partial<Pick<ClientsState, 'clients' | 'details'>>) =>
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
      const clients = await fetchClients();
      // An answer to an earlier request is fine until a newer one is there.
      if (request < shown.current) return;
      shown.current = request;
      keep(() => ({ clients }));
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

  const { clients, details } = loaded.userId === userId ? loaded : EMPTY;
  return (
    <ClientsContext.Provider value={{ clients, failed, refresh, details, loadDetails }}>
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
