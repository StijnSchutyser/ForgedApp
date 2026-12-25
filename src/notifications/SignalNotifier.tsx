import { useCallback, useEffect, useRef } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { usePro } from '../pro/ProProvider';
import { fetchSignals } from '../pro/proApi';
import { readSeen, signalsOf } from '../pro/signals';
import { displayName } from '../profile/format';
import { useNotifications } from './NotificationsProvider';
import { useRegularCheck } from './useRegularCheck';

/**
 * Tells a trainer when a client reported pain or wrote a remark around a workout. While the app is
 * closed nothing arrives: that needs push from a server. The PAR-Q has its own (FormNotifier).
 */
export default function SignalNotifier() {
  const { account } = usePro();
  return account && <Notifier />;
}

function Notifier() {
  const { session } = useAuth();
  const { notify } = useNotifications();
  const userId = session?.user.id;
  // notify changes with every notification; that is no reason to look again.
  const notifyRef = useRef(notify);
  useEffect(() => {
    notifyRef.current = notify;
  }, [notify]);

  const check = useCallback(async () => {
    if (!userId) return;
    // A check that fails is tried again a minute later.
    const clients = await fetchSignals().catch(() => null);
    if (!clients) return;
    const signals = clients.map((client) => ({
      client,
      ids: signalsOf({ ...client, parq: null }).map(({ id }) => id),
    }));
    // Read and written without a pause in between, so two checks at once never tell the same twice.
    const key = `forged.toldSignals.${userId}`;
    const told = JSON.parse(localStorage.getItem(key) ?? '[]') as string[];
    localStorage.setItem(key, JSON.stringify(signals.flatMap(({ ids }) => ids)));
    const seen = readSeen(userId);
    for (const { client, ids } of signals) {
      const isNews = (id: string) => !told.includes(id) && !seen[client.client_id]?.includes(id);
      if (!ids.some(isNews)) continue;
      // Not what it is about: this can show on the lock screen.
      await notifyRef.current({
        kind: 'workout',
        side: 'pro',
        title: 'Bericht bij een workout',
        body: `${displayName(client, 'Een klant')} gaf iets door over een workout. Bekijk het profiel.`,
        href: `/client/${client.client_id}`,
      });
    }
  }, [userId]);

  useRegularCheck(check);

  return null;
}
