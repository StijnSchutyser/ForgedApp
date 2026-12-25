import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { forgetSaved } from '../lib/saved';
import { isSupabaseConfigured, savedSession, supabase } from '../lib/supabase';

type AuthState = {
  /** Known right away at app start: it is kept on the device. null = signed out. */
  session: Session | null;
};

const AuthContext = createContext<AuthState>({ session: null });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(() => (isSupabaseConfigured ? savedSession() : null));

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let userId = savedSession()?.user.id;
    const { data } = supabase.auth.onAuthStateChange((event, newSession) => {
      // At the start "no session" can also mean: no connection to renew it. When it really ended,
      // Supabase removes it from the device.
      if (event === 'INITIAL_SESSION' && !newSession && savedSession()) return;
      if (event === 'SIGNED_OUT' && userId) forgetSaved(userId);
      userId = newSession?.user.id;
      setSession(newSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return <AuthContext.Provider value={{ session }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
