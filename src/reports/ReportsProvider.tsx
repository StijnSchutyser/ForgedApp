import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { fetchReports } from './reportsApi';
import type { Report } from './types';

type ReportsState = {
  /** Newest first; null until they are loaded. */
  reports: Report[] | null;
  /** True when the last attempt to load failed. */
  failed: boolean;
  refresh: () => Promise<void>;
};

const ReportsContext = createContext<ReportsState>({ reports: null, failed: false, refresh: async () => {} });

/** The reports the user got from their trainer, shared by Voortgang, the notifications and the report itself. */
export function ReportsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // Remembers whose reports these are, so another account never sees them.
  const [loaded, setLoaded] = useState<{ userId: string; reports: Report[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++latest.current;
    if (!userId) return setLoaded(null);
    try {
      const reports = await fetchReports();
      if (request !== latest.current) return;
      setLoaded({ userId, reports });
      setFailed(false);
    } catch {
      if (request === latest.current) setFailed(true);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const reports = loaded && loaded.userId === userId ? loaded.reports : null;
  return <ReportsContext.Provider value={{ reports, failed, refresh }}>{children}</ReportsContext.Provider>;
}

export function useReports() {
  return useContext(ReportsContext);
}
