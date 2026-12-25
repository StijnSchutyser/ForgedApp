import * as Notifications from 'expo-notifications';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState, Linking } from 'react-native';

import { useAuth } from '../auth/AuthProvider';
import { ANDROID_CHANNEL, REST_KIND, ensureAndroidChannel } from './channel';
import type { AppNotification, NotificationKind, OsPermission } from './types';

const isRest = (notification: Notifications.Notification) =>
  notification.request.content.data?.kind === REST_KIND;

// Show notifications as a banner too while the app is open. The end of a rest only makes its sound:
// the timer on the screen already shows it.
Notifications.setNotificationHandler({
  handleNotification: async (notification) => ({
    shouldShowBanner: !isRest(notification),
    shouldShowList: !isRest(notification),
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Keep the list short: older notifications drop off. */
const MAX_ITEMS = 100;
/** The user's own on/off switch in Settings (on top of what the system allows). */
const ENABLED_KEY = 'forged.notifications.enabled';
const WEEKLY_ID = 'weekly-kickoff';

type NewNotification = { kind: NotificationKind; title: string; body: string; href?: string; side?: 'pro' };

type Value = {
  items: AppNotification[];
  unreadCount: number;
  /** What the system allows. */
  permission: OsPermission;
  /** True when notifications reach the lock screen: allowed by the system and switched on here. */
  enabled: boolean;
  /** Switch notifications on or off. Returns 'blocked' when only the system settings can allow them. */
  setEnabled: (value: boolean) => Promise<OsPermission>;
  openSystemSettings: () => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  /** Add a notification: in the list, and on the lock screen when notifications are on. */
  notify: (notification: NewNotification) => Promise<void>;
  /** Add a notification the system delivered (e.g. tapped on the lock screen); returns its id, or null when it is for another account. */
  addFromSystem: (notification: Notifications.Notification) => string | null;
};

const NotificationsContext = createContext<Value | null>(null);

/**
 * In-app notifications (stored on this phone for now, per account) and lock screen notifications.
 * Later the list moves to Supabase, together with workouts and schedules.
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id;
  const createdAt = session?.user.created_at;
  const listKey = userId ? `forged.notifications.${userId}` : null;

  const [items, setItems] = useState<AppNotification[]>([]);
  const [permission, setPermission] = useState<OsPermission>('undetermined');
  const [switchedOn, setSwitchedOn] = useState(() => localStorage.getItem(ENABLED_KEY) !== 'false');
  const enabled = permission === 'granted' && switchedOn;

  // Load this account's list; a new account starts with a welcome.
  useEffect(() => {
    if (!listKey) return setItems([]);
    const saved = localStorage.getItem(listKey);
    setItems(saved ? (JSON.parse(saved) as AppNotification[]) : starterNotifications(createdAt));
  }, [listKey, createdAt]);

  const save = useCallback(
    (update: (current: AppNotification[]) => AppNotification[]) => {
      setItems((current) => {
        const next = update(current).slice(0, MAX_ITEMS);
        if (listKey) localStorage.setItem(listKey, JSON.stringify(next));
        return next;
      });
    },
    [listKey],
  );

  const addFromSystem = useCallback(
    (notification: Notifications.Notification) => {
      if (isRest(notification) || !isFor(notification, userId)) return null;
      const item = fromSystem(notification);
      save((current) => (current.some((n) => n.id === item.id) ? current : [item, ...current]));
      return item.id;
    },
    [save, userId],
  );

  // Notifications that arrived while the app was closed are in Notification Centre: copy them in.
  const syncDelivered = useCallback(async () => {
    const delivered = await Notifications.getPresentedNotificationsAsync();
    delivered.forEach(addFromSystem);
  }, [addFromSystem]);

  const checkPermission = useCallback(async () => {
    setPermission(toOsPermission(await Notifications.getPermissionsAsync()));
  }, []);

  // Check again when coming back to the app, e.g. from the system settings.
  useEffect(() => {
    checkPermission();
    syncDelivered();
    const appState = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      checkPermission();
      syncDelivered();
    });
    const received = Notifications.addNotificationReceivedListener(addFromSystem);
    return () => {
      appState.remove();
      received.remove();
    };
  }, [checkPermission, syncDelivered, addFromSystem]);

  // Keep the weekly reminder in step with the switch.
  useEffect(() => {
    if (enabled) scheduleWeeklyKickoff();
    else Notifications.cancelAllScheduledNotificationsAsync();
  }, [enabled]);

  const setEnabled = useCallback(async (value: boolean) => {
    localStorage.setItem(ENABLED_KEY, String(value));
    setSwitchedOn(value);
    if (!value) return 'granted' as OsPermission;

    let current = toOsPermission(await Notifications.getPermissionsAsync());
    if (current === 'undetermined') {
      // Android only shows the system question once a channel exists.
      await ensureAndroidChannel();
      current = toOsPermission(await Notifications.requestPermissionsAsync());
    }
    setPermission(current);
    return current;
  }, []);

  const value = useMemo<Value>(
    () => ({
      items,
      unreadCount: items.filter((n) => !n.read).length,
      permission,
      enabled,
      setEnabled,
      openSystemSettings: () => Linking.openSettings(),
      markRead: (id) => save((current) => current.map((n) => (n.id === id ? { ...n, read: true } : n))),
      markAllRead: () => save((current) => current.map((n) => ({ ...n, read: true }))),
      notify: async ({ kind, title, body, href, side }) => {
        if (!enabled) {
          save((current) => [newItem({ kind, title, body, href, side }), ...current]);
          return;
        }
        // Shown by the system; the "received" listener then adds it to the list.
        await ensureAndroidChannel();
        await Notifications.scheduleNotificationAsync({
          content: { title, body, data: { kind, href, side, userId } },
          trigger: null,
        });
      },
      addFromSystem,
    }),
    [items, permission, enabled, setEnabled, save, addFromSystem, userId],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const value = useContext(NotificationsContext);
  if (!value) throw new Error('useNotifications must be used inside NotificationsProvider');
  return value;
}

function toOsPermission(response: Notifications.NotificationPermissionsStatus): OsPermission {
  const ios = response.ios?.status;
  if (
    response.granted ||
    ios === Notifications.IosAuthorizationStatus.PROVISIONAL ||
    ios === Notifications.IosAuthorizationStatus.EPHEMERAL
  ) {
    return 'granted';
  }
  return response.status === 'undetermined' && response.canAskAgain ? 'undetermined' : 'blocked';
}

/** Monday 8:00: a nudge to look at the week. Same identifier, so it is never scheduled twice. */
async function scheduleWeeklyKickoff() {
  await ensureAndroidChannel();
  await Notifications.scheduleNotificationAsync({
    identifier: WEEKLY_ID,
    content: {
      title: 'Een nieuwe week',
      body: 'Wat staat er deze week op het programma? Bekijk je planning.',
      data: { kind: 'reminder', href: '/' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: 2, // 1 = Sunday, so 2 = Monday
      hour: 8,
      minute: 0,
      channelId: ANDROID_CHANNEL,
    },
  });
}

const KINDS: NotificationKind[] = ['welcome', 'plan', 'workout', 'reminder', 'streak', 'form', 'report'];

/** False when it was sent to another account on this phone. Reminders name no account. */
function isFor(notification: Notifications.Notification, userId?: string) {
  const recipient = notification.request.content.data?.userId;
  return !recipient || recipient === userId;
}

function fromSystem(notification: Notifications.Notification): AppNotification {
  const { content, identifier } = notification.request;
  const data = (content.data ?? {}) as { kind?: string; href?: string; side?: string };
  return {
    // A repeating reminder keeps its identifier, so the date makes each delivery unique.
    id: `${identifier}:${notification.date}`,
    kind: KINDS.includes(data.kind as NotificationKind) ? (data.kind as NotificationKind) : 'reminder',
    title: content.title ?? 'Forged',
    body: content.body ?? '',
    createdAt: new Date(notification.date).toISOString(),
    read: false,
    href: typeof data.href === 'string' ? data.href : undefined,
    side: data.side === 'pro' ? 'pro' : undefined,
  };
}

function newItem({ kind, title, body, href, side }: NewNotification): AppNotification {
  const createdAt = new Date().toISOString();
  return { id: `app:${createdAt}:${Math.random().toString(36).slice(2, 8)}`, kind, title, body, createdAt, read: false, href, side };
}

/** Older accounts than this know the app: on a new device they start without a welcome. */
const NEW_ACCOUNT_MS = 24 * 60 * 60 * 1000;

/** First notification for a new account. What to do first is on Home. */
function starterNotifications(createdAt?: string): AppNotification[] {
  if (!createdAt || Date.now() - Date.parse(createdAt) > NEW_ACCOUNT_MS) return [];
  return [
    newItem({
      kind: 'welcome',
      title: 'Welkom bij Forged',
      body: 'Fijn dat je er bent. Hier vind je herinneringen en nieuws over je voortgang.',
    }),
  ];
}
