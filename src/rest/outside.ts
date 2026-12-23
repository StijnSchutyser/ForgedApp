import { requireOptionalNativeModule } from 'expo';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { colors } from '../design-system/theme';
import { ANDROID_CHANNEL, ensureAndroidChannel, REST_KIND } from '../notifications/channel';
import { REST_STEP } from './rest';

// The rest timer outside the app. What is possible depends on how the app was started:
// - own build, iPhone: a Live Activity on the lock screen and in the Dynamic Island, and a notification at the end;
// - own build, Android: a notification that counts down (modules/rest-timer), and one at the end;
// - Expo Go: only the notification at the end, because Expo Go has no native code of our own.

export type OutsideRest = {
  /** Tells one rest from another; when it started. */
  id: number;
  endsAt: number;
  /** Milliseconds of the whole rest. */
  total: number;
  /** What comes next, e.g. "Bench press · Set 2 van 3". */
  text: string;
  /** Notifications are allowed and switched on. A Live Activity has its own switch in the iPhone settings. */
  alert: boolean;
};

type AndroidTimer = {
  show(rest: Record<string, string | number>): void;
  hide(): void;
  /** When this rest ends now, after its own buttons; 0 when it was skipped, null when it is another one. */
  endOf(id: number): number | null;
};

const android = Platform.OS === 'android' ? requireOptionalNativeModule<AndroidTimer>('ForgedRestTimer') : null;
const liveActivity = loadLiveActivity();

function loadLiveActivity(): typeof import('./RestActivity') | null {
  // Only loaded where it exists: importing expo-widgets fails in Expo Go.
  if (Platform.OS !== 'ios' || !requireOptionalNativeModule('ExpoWidgets')) return null;
  try {
    return require('./RestActivity');
  } catch (error) {
    // Happens when Metro was already running while expo-widgets was installed. The app has to open anyway.
    console.warn('Geen Dynamic Island. Start opnieuw met: npx expo start --clear', error);
    return null;
  }
}

const NOTIFICATION = 'rest-over';
const DONE_TITLE = 'Rust voorbij';
const doneText = (text: string) => (text ? `Tijd voor ${text}` : 'Tijd voor je volgende set');
const LINK = 'forged://workout/active';

let queue = Promise.resolve();
/** One after the other, so an older rest can't win. A timer that can't be shown never stops the workout. */
function inOrder(work: () => Promise<unknown> | void) {
  queue = queue.then(work).then(
    () => {},
    () => {},
  );
}

/** Shows the rest, or changes the one that is there. */
export function showRest(rest: OutsideRest) {
  const { id, endsAt, total, text, alert } = rest;
  if (liveActivity) inOrder(() => liveActivity.show(endsAt, total, text));
  inOrder(async () => {
    await Notifications.cancelScheduledNotificationAsync(NOTIFICATION);
    if (!alert) return android?.hide();
    if (android) {
      return android.show({
        id,
        endsAt,
        title: 'Rust',
        text: text && `Hierna: ${text}`,
        doneTitle: DONE_TITLE,
        doneText: doneText(text),
        addLabel: `+${REST_STEP} s`,
        addSeconds: REST_STEP,
        skipLabel: 'Overslaan',
        link: LINK,
        color: colors.brandPrimary,
      });
    }
    await ensureAndroidChannel();
    const seconds = Math.round((endsAt - Date.now()) / 1000);
    if (seconds < 1) return;
    await Notifications.scheduleNotificationAsync({
      identifier: NOTIFICATION,
      content: {
        title: DONE_TITLE,
        body: doneText(text),
        sound: 'default',
        interruptionLevel: 'active',
        data: { kind: REST_KIND },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
        channelId: ANDROID_CHANNEL,
      },
    });
  });
}

/** Takes away everything that is outside the app, also of a rest from before a restart. */
export function hideRest() {
  if (liveActivity) inOrder(() => liveActivity.hide());
  inOrder(async () => {
    android?.hide();
    await Notifications.cancelScheduledNotificationAsync(NOTIFICATION);
    await Notifications.dismissNotificationAsync(NOTIFICATION);
  });
}

/** When the rest ends according to the notification with buttons; 0 = skipped, null = nothing known. */
export function changedOutside(id: number): number | null {
  return android?.endOf(id) ?? null;
}
