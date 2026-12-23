import * as Haptics from 'expo-haptics';
import { BellRing } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { AccessibilityInfo, AppState, Platform } from 'react-native';

import { openActionSheet } from '../components/ActionSheet';
import { useNotifications } from '../notifications/NotificationsProvider';
import { useDraft } from '../workouts/DraftProvider';
import { ADD } from './buttons';
import { addToRest, moveRest, REST_DONE_MS, REST_STEP, setNumberText } from './rest';
import { changedOutside, hideRest, onOutsideButton, showRest } from './outside';
import { useRest } from './useRest';

/** Whether the user was asked for notifications at the end of a rest. Once per phone. */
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
  const { startedAt, endsAt, total } = rest ?? {};
  const text = next ? `${next.name} · ${setNumberText(next)}` : '';

  useEffect(() => {
    if (!startedAt || !endsAt || !total) hideRest();
    else if (endsAt > Date.now()) showRest({ id: startedAt, endsAt, total, text, alert: enabled });
  }, [startedAt, endsAt, total, text, enabled]);

  // Without permission nothing can tell outside the app that the rest is over, so ask at the first rest.
  const firstRest = useRef(startedAt);
  useEffect(() => {
    if (!startedAt || startedAt === firstRest.current) return;
    if (permission === 'granted' || localStorage.getItem(ASKED_KEY)) return;
    const timer = setTimeout(() => {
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
    const away = setTimeout(() => active() && clear(), Math.max(0, left + REST_DONE_MS));

    function comeBack() {
      // Android: the notification has its own buttons.
      const changed = changedOutside(startedAt!);
      if (changed !== null && changed !== endsAt) {
        setDraft((now) => (now?.rest && now.rest.startedAt === startedAt ? { ...now, rest: moveRest(now.rest, changed) } : now));
      } else if (Date.now() >= endsAt!) {
        clear();
      }
    }
    const subscriptions = [
      AppState.addEventListener('change', (state) => state === 'active' && comeBack()),
      // Closing the notification shade on Android.
      ...(Platform.OS === 'android' ? [AppState.addEventListener('focus', comeBack)] : []),
    ];
    return () => {
      [warn, signal, away].forEach(clearTimeout);
      subscriptions.forEach((s) => s.remove());
    };
    // setDraft is new on every render, and always changes the newest workout.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt, endsAt]);

  return null;
}
