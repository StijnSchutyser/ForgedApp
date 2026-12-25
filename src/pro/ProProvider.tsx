import { BriefcaseBusiness } from 'lucide-react-native';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { openActionSheet } from '../components/ActionSheet';
import { keepSaved, readSaved } from '../lib/saved';
import { useProfile } from '../profile/ProfileProvider';
import { createProAccount, fetchProAccount } from './proApi';
import type { Mode, ProAccount } from './types';

type ProState = {
  /** null when the user has no professional account. */
  account: ProAccount | null;
  /** True until it is known which side of the app to open. */
  loading: boolean;
  mode: Mode;
  switchTo: (mode: Mode) => void;
  /** Creates the professional account. Follow it with switchTo('pro'). */
  start: () => Promise<void>;
  refresh: () => Promise<void>;
  /** Chosen on the login screen, before there is an account: start professional after signing in. */
  wantsPro: boolean;
  setWantsPro: (wants: boolean) => void;
};

const ProContext = createContext<ProState>({
  account: null,
  loading: true,
  mode: 'personal',
  switchTo: () => {},
  start: async () => {},
  refresh: async () => {},
  wantsPro: false,
  setWantsPro: () => {},
});

/** Kept on the device, because someone who signs up first leaves the app to confirm their email. */
const WANTS_KEY = 'forged.wantsPro';
const modeKey = (userId: string) => `forged.mode.${userId}`;
/** The side that was open last on this device. */
export const savedMode = (userId: string): Mode => (localStorage.getItem(modeKey(userId)) === 'pro' ? 'pro' : 'personal');

type Loaded = { userId: string; account: ProAccount | null; mode: Mode };

/** What is kept on this device; null when that is nothing. */
function savedAccount(userId: string | null): Loaded | null {
  const saved = readSaved<{ account: ProAccount | null }>('pro', userId);
  return userId && saved ? { userId, account: saved.account, mode: saved.account ? savedMode(userId) : 'personal' } : null;
}

/**
 * The user's professional account, and which side of the app is open. Both sides belong to one login,
 * so switching never asks for a password.
 */
export function ProProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const { profile } = useProfile();
  const userId = session?.user.id ?? null;
  const onboarded = !!profile?.onboarding_completed_at && profile.id === userId;
  // Remembers whose account this is, so another user never sees it.
  const [loaded, setLoaded] = useState(() => savedAccount(userId));
  const [wantsPro, setWants] = useState(() => localStorage.getItem(WANTS_KEY) === 'yes');
  const starting = useRef(false);

  // Another account signed in: go on with what is known about it.
  const kept = (loaded?.userId ?? null) !== userId && savedAccount(userId);
  if (kept) setLoaded(kept);

  const setWantsPro = useCallback((wants: boolean) => {
    if (wants) localStorage.setItem(WANTS_KEY, 'yes');
    else localStorage.removeItem(WANTS_KEY);
    setWants(wants);
  }, []);

  const refresh = useCallback(async () => {
    if (!userId) return setLoaded(null);
    try {
      const account = await fetchProAccount();
      keepSaved('pro', userId, { account });
      setLoaded({ userId, account, mode: account ? savedMode(userId) : 'personal' });
    } catch {
      // Never keeps anyone from their own workouts: when nothing is known, open the personal side.
      setLoaded((now) => (now?.userId === userId ? now : { userId, account: null, mode: 'personal' }));
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const start = useCallback(async () => {
    if (!userId) return;
    const account = await createProAccount();
    keepSaved('pro', userId, { account });
    setLoaded({ userId, account, mode: savedMode(userId) });
  }, [userId]);

  const switchTo = useCallback(
    (mode: Mode) => {
      if (!userId) return;
      localStorage.setItem(modeKey(userId), mode);
      setLoaded((now) => now && { ...now, mode });
    },
    [userId],
  );

  const current = loaded && loaded.userId === userId ? loaded : null;
  const ready = !!current;

  // Signed in with the choice from the login screen: open the professional side right away.
  useEffect(() => {
    if (!wantsPro || !ready || !onboarded || starting.current) return;
    starting.current = true;
    start()
      .then(() => switchTo('pro'))
      .catch((e: Error) =>
        openActionSheet({
          icon: BriefcaseBusiness,
          title: 'Professioneel account niet gestart',
          body: `${e.message} Je vindt Forged voor professionals ook in je profiel.`,
          cancel: 'Begrepen',
        }),
      )
      .finally(() => {
        starting.current = false;
        setWantsPro(false);
      });
  }, [wantsPro, ready, onboarded, start, switchTo, setWantsPro]);

  return (
    <ProContext.Provider
      value={{
        account: current?.account ?? null,
        loading: !!userId && (!ready || (wantsPro && onboarded)),
        mode: current?.account ? current.mode : 'personal',
        switchTo,
        start,
        refresh,
        wantsPro,
        setWantsPro,
      }}
    >
      {children}
    </ProContext.Provider>
  );
}

export function usePro() {
  return useContext(ProContext);
}
