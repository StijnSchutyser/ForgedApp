import { requireOptionalNativeModule } from 'expo';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { colors } from '../design-system/theme';
import { ANDROID_CHANNEL, ensureAndroidChannel, REST_KIND } from '../notifications/channel';
import { ADD, CLOSE } from './buttons';
import { REST_STEP } from './rest';

// The rest timer outside the app. What is possible depends on how the app was started:
// - own build, iPhone: a Live Activity on the lock screen and in the Dynamic Island. At the end the alarm of iOS 26
//   (modules/rest-timer), or a notification on an older iOS or without permission for alarms;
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
  /** The big alarm of iOS 26 is allowed; it comes instead of the notification. */
  alarm: boolean;
};

export type AlarmPermission = 'granted' | 'undetermined' | 'denied' | 'unavailable';

type AndroidTimer = {
  show(rest: Record<string, string | number>): void;
  hide(): void;
  /** When this rest ends now, after its own buttons; 0 when it was skipped, null when it is another one. */
  endOf(id: number): number | null;
};

type IosAlarm = {
  permission(): AlarmPermission;
  ask(): Promise<AlarmPermission>;
  schedule(rest: Record<string, string | number>): Promise<void>;
  cancel(): Promise<void>;
  /** The same as on Android, after the buttons of the alarm. */
  endOf(id: number): number | null;
  addListener(event: 'onButton', listener: () => void): { remove(): void };
};

const ios = Platform.OS === 'ios' ? requireOptionalNativeModule<IosAlarm>('ForgedRestAlarm') : null;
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
const doneText = (text: string) => (text ? `Aan de slag: ${text}` : 'Tijd om aan de slag te gaan');
const ADD_LABEL = `+${REST_STEP} s`;
const CLOSE_LABEL = 'Sluiten';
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
  const { id, endsAt, total, text, alert, alarm } = rest;
  if (liveActivity) inOrder(() => liveActivity.show(endsAt, total, text));
  inOrder(async () => {
    await Notifications.cancelScheduledNotificationAsync(NOTIFICATION);
    if (ios && alarm) {
      try {
        return await ios.schedule({
          id,
          endsAt,
          title: doneText(text),
          addLabel: ADD_LABEL,
          addSeconds: REST_STEP,
          color: colors.brandPrimary,
        });
      } catch (error) {
        // For example too many alarms on this phone: the notification takes over.
        console.warn('Geen alarm voor de rust', error);
      }
    }
    await ios?.cancel();
    if (!alert) return android?.hide();
    if (android) {
      return android.show({
        id,
        endsAt,
        title: 'Rust',
        text: text && `Hierna: ${text}`,
        doneTitle: DONE_TITLE,
        doneText: doneText(text),
        addLabel: ADD_LABEL,
        addSeconds: REST_STEP,
        skipLabel: 'Overslaan',
        closeLabel: CLOSE_LABEL,
        link: LINK,
        color: colors.brandPrimary,
      });
    }
    await ensureAndroidChannel();
    const seconds = Math.round((endsAt - Date.now()) / 1000);
    if (seconds < 1) return;
    // The buttons below the notification; on iPhone they appear when it is held or pulled down.
    await Notifications.setNotificationCategoryAsync(NOTIFICATION, [
      { identifier: ADD, buttonTitle: ADD_LABEL, options: { opensAppToForeground: false } },
      { identifier: CLOSE, buttonTitle: CLOSE_LABEL, options: { opensAppToForeground: false } },
    ]);
    await Notifications.dismissNotificationAsync(NOTIFICATION);
    await Notifications.scheduleNotificationAsync({
      identifier: NOTIFICATION,
      content: {
        title: DONE_TITLE,
        body: doneText(text),
        sound: 'default',
        interruptionLevel: 'active',
        categoryIdentifier: NOTIFICATION,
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
    await ios?.cancel();
    await Notifications.cancelScheduledNotificationAsync(NOTIFICATION);
    await Notifications.dismissNotificationAsync(NOTIFICATION);
  });
}

/** When the rest ends according to the Android notification or the iPhone alarm; 0 = closed, null = nothing known. */
export function changedOutside(id: number): number | null {
  return (android ?? ios)?.endOf(id) ?? null;
}

/** A button on the iPhone alarm was tapped; changedOutside tells what it did. */
export function onAlarmButton(listener: () => void) {
  const subscription = ios?.addListener('onButton', listener);
  return () => subscription?.remove();
}

/** Whether the big alarm may be used. "unavailable" on Android, before iOS 26 and in Expo Go. */
export const alarmPermission = (): AlarmPermission => ios?.permission() ?? 'unavailable';

/** Shows the question of iOS to allow alarms. */
export const askAlarmPermission = async (): Promise<AlarmPermission> => (await ios?.ask()) ?? 'unavailable';

/** Hears the buttons on the notification and the Live Activity. Those of our own Android notification and the alarm: changedOutside. */
export function onOutsideButton(listener: (button: typeof ADD | typeof CLOSE) => void) {
  const hear = (button: string) => {
    if (button === ADD || button === CLOSE) listener(button);
  };
  const subscriptions = [
    Notifications.addNotificationResponseReceivedListener(({ actionIdentifier, notification }) => {
      if (notification.request.content.data?.kind !== REST_KIND || actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER) return;
      hear(actionIdentifier);
      // The next one has the same identifier, and a tap on it would go unnoticed.
      Notifications.clearLastNotificationResponse();
    }),
    liveActivity?.onButton(hear),
  ];
  return () => subscriptions.forEach((s) => s?.remove());
}
