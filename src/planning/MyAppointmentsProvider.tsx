import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { useAuth } from '../auth/AuthProvider';
import { fetchMyAppointments } from './appointmentsApi';
import type { MyAppointment } from './types';

type MyAppointmentsState = {
  /** What is still to come, earliest first; undefined until it is loaded. */
  appointments: MyAppointment[] | undefined;
  /** True when the last attempt to load failed. */
  failed: boolean;
  refresh: () => Promise<void>;
};

const MyAppointmentsContext = createContext<MyAppointmentsState>({
  appointments: undefined,
  failed: false,
  refresh: async () => {},
});

/** The appointments a personal trainer planned with the user, for Home and the page Planning. */
export function MyAppointmentsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // Remembers whose these are, so another account never sees them.
  const [loaded, setLoaded] = useState<{ userId: string; appointments: MyAppointment[] } | null>(null);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    if (!userId) return;
    try {
      const appointments = await fetchMyAppointments();
      setLoaded({ userId, appointments });
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [userId]);

  // The trainer can have moved something while the app was away. Home asks for them when it opens.
  useEffect(() => {
    const appState = AppState.addEventListener('change', (next) => {
      if (next === 'active') refresh();
    });
    return () => appState.remove();
  }, [refresh]);

  const appointments = loaded && loaded.userId === userId ? loaded.appointments : undefined;
  return (
    <MyAppointmentsContext.Provider value={{ appointments, failed, refresh }}>{children}</MyAppointmentsContext.Provider>
  );
}

export function useMyAppointments() {
  return useContext(MyAppointmentsContext);
}
