import * as Haptics from 'expo-haptics';
import { AlarmClock, BellRing } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, Platform } from 'react-native';

import { openActionSheet } from '../components/ActionSheet';
import { useNotifications } from '../notifications/NotificationsProvider';
import { useDraft } from '../workouts/DraftProvider';
import { ADD } from './buttons';
import { addToRest, moveRest, REST_DONE_MS, REST_STEP, setNumberText } from './rest';
import {
  alarmPermission,
  askAlarmPermission,
  changedOutside,
  hideRest,
  onAlarmButton,
  onOutsideButton,
  showRest,
} from './outside';
import { useRest } from './useRest';

/** Whether the user was asked for an alarm or notifications at the end of a rest. Once per phone each. */
const ASKED_ALARM_KEY = 'forged.restAlarm.asked';
const ASKED_KEY = 'forged.restAlert.asked';
/** Lets the big timer slide in first. */
const ASK_DELAY = 1000;

/**
 * Keeps the rest timer on the lock screen, in the Dynamic Island and between the notifications the
 * same as the one in the app, and signals the end. Render it once the main app is reachable.
 */
export default function RestTimerSync() {
  const { rest, next } = useRest();
  const { setDraft } = useDraft();
  const { enabled, permission, setEnabled, openSystemSettings } = useNotifications();
  // The big alarm of iOS 26. Without it, a notification says that the rest is over.
  const [alarmState, setAlarmState] = useState(alarmPermission);
  const alarm = alarmState === 'granted';
  const { startedAt, endsAt, total } = rest ?? {};
  const text = next ? `${next.name} · ${setNumberText(next)}` : '';

  useEffect(() => {
    if (!startedAt || !endsAt || !total) hideRest();
    else if (endsAt > Date.now()) showRest({ id: startedAt, endsAt, total, text, alert: enabled, alarm });
  }, [startedAt, endsAt, total, text, enabled, alarm]);

  // Allowed or not can change in the settings of the phone.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && setAlarmState(alarmPermission()));
    return () => subscription.remove();
  }, []);

  async function turnOnAlarm() {
    const answer = await askAlarmPermission();
    setAlarmState(answer);
    // No alarm after all (the simulator of iOS 27 always refuses): the notification is the backup.
    if (answer !== 'granted' && permission === 'undetermined') {
      localStorage.setItem(ASKED_KEY, 'true');
      await setEnabled(true);
    }
  }

  // Without permission nothing can tell outside the app that the rest is over, so ask at the first rest.
  const firstRest = useRef(startedAt);
  useEffect(() => {
    if (!startedAt || startedAt === firstRest.current) return;
    // A browser can't do either; there the app makes a sound (src/web/WebExtras.web.tsx).
    if (alarm || Platform.OS === 'web') return;
    const askAlarm = alarmState === 'undetermined' && !localStorage.getItem(ASKED_ALARM_KEY);
    if (!askAlarm && (permission === 'granted' || localStorage.getItem(ASKED_KEY))) return;
    const timer = setTimeout(() => {
      if (askAlarm) {
        localStorage.setItem(ASKED_ALARM_KEY, 'true');
        openActionSheet({
          icon: AlarmClock,
          title: 'Een alarm als je rust voorbij is?',
          body: 'Dan weet je altijd wanneer je weer aan de slag kan, ook in een andere app of met je iPhone op stil.',
          actions: [{ label: 'Aanzetten', onPress: turnOnAlarm }],
          cancel: 'Niet nu',
        });
        return;
      }
      localStorage.setItem(ASKED_KEY, 'true');
      const blocked = permission === 'blocked';
      openActionSheet({
        icon: BellRing,
        title: 'Een seintje als je rust voorbij is?',
        body: `Dan weet je ook in een andere app wanneer je weer aan de slag kan. ${
          blocked ? 'Zet meldingen voor Forged aan in de instellingen van je toestel.' : 'Hiermee zet je alle meldingen van Forged aan.'
        }`,
        actions: [
          blocked
            ? { label: 'Naar instellingen', onPress: openSystemSettings }
            : { label: 'Aanzetten', onPress: () => void setEnabled(true) },
        ],
        cancel: 'Niet nu',
      });
    }, ASK_DELAY);
    return () => clearTimeout(timer);
    // Only when a rest starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt]);

  /** Takes over what the buttons of the Android notification or the iPhone alarm did. False when they did nothing. */
  function takeOver(id: number, end: number) {
    const changed = changedOutside(id);
    if (changed === null || changed === end) return false;
    setDraft((now) => (now?.rest && now.rest.startedAt === id ? { ...now, rest: moveRest(now.rest, changed) } : now));
    return true;
  }

  // Those buttons also work while the app is gone.
  useEffect(() => {
    if (startedAt && endsAt) takeOver(startedAt, endsAt);
    // Only at the start: later on, the rest in the app can be newer than the one outside.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () =>
      onOutsideButton((button) =>
        setDraft((now) => now?.rest ? { ...now, rest: button === ADD ? addToRest(now.rest, REST_STEP) : null } : now),
      ),
    // setDraft always changes the newest workout.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Signed out: nothing may stay on the lock screen.
  useEffect(() => () => hideRest(), []);

  useEffect(() => {
    if (!startedAt || !endsAt) return;
    const left = endsAt - Date.now();
    const active = () => AppState.currentState === 'active';

    /** Puts the timer away once "Tijd voor je volgende set" was there long enough. */
    const clear = () => setDraft((now) => (now?.rest?.startedAt === startedAt ? { ...now, rest: null } : now));

    const warn = setTimeout(() => {
      if (active()) AccessibilityInfo.announceForAccessibility('Nog 10 seconden rust');
    }, left - 10_000);
    const signal = setTimeout(() => {
      // A timer that ran out in the background only gets here on coming back; that is no news any more.
      if (!active() || Date.now() - endsAt > 1500) return;
      if (Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      else Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm);
      AccessibilityInfo.announceForAccessibility('Rust voorbij. Tijd voor je volgende set');
    }, left);
    if (left < 10_000) clearTimeout(warn);
    if (left < 0) clearTimeout(signal);
    // Not in the background: that would take "Rust voorbij" off the lock screen again.
    // An alarm rings until someone answers it, also inside the app.
    const rings = alarm && left > 0;
    const away = rings ? undefined : setTimeout(() => active() && clear(), Math.max(0, left + REST_DONE_MS));
    let wasAway = false;

    function comeBack() {
      if (takeOver(startedAt!, endsAt!)) return;
      // The alarm can lie on top of the app for a moment; only really coming back answers it.
      if (Date.now() >= endsAt! && (!rings || wasAway)) clear();
    }
    const subscriptions = [
      AppState.addEventListener('change', (state) => {
        if (state === 'background') wasAway = true;
        if (state === 'active') comeBack();
      }),
      // Closing the notification shade on Android.
      ...(Platform.OS === 'android' ? [AppState.addEventListener('focus', comeBack)] : []),
    ];
    const stopListening = onAlarmButton(() => takeOver(startedAt, endsAt));
    return () => {
      [warn, signal, away].forEach(clearTimeout);
      subscriptions.forEach((s) => s.remove());
      stopListening();
    };
    // setDraft is new on every render, and always changes the newest workout.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt, endsAt, alarm]);

  return null;
}
