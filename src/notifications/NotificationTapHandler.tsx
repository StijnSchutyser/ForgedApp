import * as Notifications from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { useEffect, useRef } from 'react';

import { useNotifications } from './NotificationsProvider';

/**
 * Opens the right screen when a lock screen notification is tapped, also when that tap started
 * the app. Render it only once the main app is reachable (signed in and onboarded).
 */
export default function NotificationTapHandler() {
  const response = Notifications.useLastNotificationResponse();
  const { addFromSystem, markRead } = useNotifications();
  const handled = useRef<string | null>(null);

  useEffect(() => {
    if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const key = `${response.notification.request.identifier}:${response.notification.date}`;
    if (handled.current === key) return;
    handled.current = key;

    const id = addFromSystem(response.notification);
    markRead(id);
    Notifications.clearLastNotificationResponse();

    const href = response.notification.request.content.data?.href;
    router.push((typeof href === 'string' ? href : '/notifications') as Href);
  }, [response, addFromSystem, markRead]);

  return null;
}
