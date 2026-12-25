import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { fetchProfile } from './profileApi';
import type { Profile } from './types';
import { errorText } from '../lib/errors';
import { forgetSaved, keepSaved, readSaved, useRetry } from '../lib/saved';

type ProfileState = {
  profile: Profile | null;
  /** True until it is known whether there is a profile, or loading it failed. */
  loading: boolean;
  /** Why the last attempt failed. There can still be a profile then: the one kept on the device. */
  error: string | null;
  refresh: () => Promise<void>;
};

const ProfileContext = createContext<ProfileState>({
  profile: null,
  loading: true,
  error: null,
  refresh: async () => {},
});

const LOAD_FAILED = 'Controleer je internetverbinding en probeer het opnieuw. Een workout die loopt, staat veilig op dit toestel.';
/** How long to wait for a first answer before offering to try again. A later answer still counts. */
const PATIENCE_MS = 10_000;

/** Which user the profile belongs to; avoids showing someone else's right after signing in. */
type Loaded = { userId: string | null; profile: Profile | null; known: boolean };

/** What is known without asking: the profile kept on this device. */
function start(userId: string | null): Loaded {
  const profile = readSaved<Profile>('profile', userId) ?? null;
  return { userId, profile, known: !userId || !!profile };
}

/** The user's profile. Kept on the device, so the app also opens without a connection. */
export function ProfileProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [loaded, setLoaded] = useState(() => start(userId));
  const [error, setError] = useState<string | null>(null);

  // Another account signed in: switch before anything is drawn.
  if (loaded.userId !== userId) {
    setLoaded(start(userId));
    setError(null);
  }

  const latest = useRef(0);
  const refresh = useCallback(async () => {
    const request = ++latest.current;
    if (!userId) return;
    setError(null);
    const fail = (e?: unknown) => {
      if (request === latest.current) setError(errorText(e, LOAD_FAILED));
    };
    const patience = setTimeout(fail, PATIENCE_MS);
    try {
      const profile = await fetchProfile(userId);
      if (request !== latest.current) return;
      if (profile) keepSaved('profile', userId, profile);
      else forgetSaved(userId);
      setLoaded({ userId, profile, known: true });
      setError(null);
    } catch (e) {
      fail(e);
    } finally {
      clearTimeout(patience);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);
  useRetry(!!error, refresh);

  const { profile, known } = loaded.userId === userId ? loaded : start(userId);
  return (
    <ProfileContext.Provider value={{ profile, loading: !known && !error, error, refresh }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  return useContext(ProfileContext);
}
