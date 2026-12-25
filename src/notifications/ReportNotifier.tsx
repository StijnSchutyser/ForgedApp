import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useAuth } from '../auth/AuthProvider';
import { useReports } from '../reports/ReportsProvider';
import type { Report } from '../reports/types';
import { useNotifications } from './NotificationsProvider';

/** How often to look for new reports while the app is open. */
const CHECK_MS = 60_000;
/** On a phone that hasn't kept track yet, older reports than this aren't news. */
const NEWS_MS = 7 * 24 * 60 * 60 * 1000;

const seenKey = (userId: string) => `forged.trainerReports.${userId}`;

/** The reports that weren't there before, oldest first. Remembers them, so each one is news only once. */
function takeNewReports(reports: Report[], userId: string) {
  const saved = localStorage.getItem(seenKey(userId));
  const seen = saved ? (JSON.parse(saved) as string[]) : null;
  localStorage.setItem(seenKey(userId), JSON.stringify(reports.map((r) => r.id)));
  return reports
    .filter((r) => (seen ? !seen.includes(r.id) : Date.now() - Date.parse(r.created_at) < NEWS_MS))
    .reverse();
}

/**
 * Tells the user that their trainer sent a report. Looks when the app opens or comes back, and every
 * minute while it is open. While the app is closed nothing arrives: that needs push from a server.
 */
export default function ReportNotifier() {
  const { session } = useAuth();
  const { reports, refresh } = useReports();
  const { notify } = useNotifications();
  const userId = session?.user.id;

  useEffect(() => {
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') refresh();
    }, CHECK_MS);
    return () => {
      appState.remove();
      clearInterval(timer);
    };
  }, [refresh]);

  useEffect(() => {
    if (!reports || !userId) return;
    const fresh = takeNewReports(reports, userId);
    (async () => {
      for (const report of fresh) {
        // No numbers and no message here: this can show on the lock screen.
        await notify({
          kind: 'report',
          title: 'Rapport van je Personal Trainer',
          body: `${report.trainer_name ?? 'Je Personal Trainer'} stuurde je een overzicht van je vooruitgang.`,
          href: `/report/${report.id}`,
        });
      }
    })();
  }, [reports, userId, notify]);

  return null;
}
