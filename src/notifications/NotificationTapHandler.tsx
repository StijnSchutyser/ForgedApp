import * as Notifications from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { useEffect, useRef } from 'react';

import { usePro } from '../pro/ProProvider';
import { useDraft } from '../workouts/DraftProvider';
import { REST_KIND } from './channel';
import { useNotifications } from './NotificationsProvider';

/**
 * Opens the right screen when a lock screen notification is tapped, also when that tap started
 * the app. Render it only once the main app is reachable (signed in and onboarded).
 */
export default function NotificationTapHandler() {
  const response = Notifications.useLastNotificationResponse();
  const { addFromSystem, markRead } = useNotifications();
  const { account, mode, switchTo } = usePro();
  const { draft } = useDraft();
  const training = !!draft;
  const handled = useRef<string | null>(null);

  useEffect(() => {
    if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const { data } = response.notification.request.content;
    // The screen is on one side of the app. This runs again once that side is open.
    const side = data?.side === 'pro' && account ? 'pro' : 'personal';
    if (mode !== side) return switchTo(side);
    const key = `${response.notification.request.identifier}:${response.notification.date}`;
    if (handled.current === key) return;
    handled.current = key;

    const id = addFromSystem(response.notification);
    Notifications.clearLastNotificationResponse();
    // "Rust voorbij" goes back to the workout, if that is still going on.
    if (data?.kind === REST_KIND) {
      if (training) router.navigate('/workout/active');
      return;
    }
    // For another account on this phone: there is nothing here to open.
    if (!id) return;
    markRead(id);

    const href = data?.href;
    router.push((typeof href === 'string' ? href : '/notifications') as Href);
  }, [response, addFromSystem, markRead, account, mode, switchTo, training]);

  return null;
}
