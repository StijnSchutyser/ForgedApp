import { useEffect } from 'react';

import { useDraft } from '../workouts/DraftProvider';
import { useRest } from '../rest/useRest';

let audio: AudioContext | null = null;

/** Browsers only allow sound after a tap, so get it ready at every tap; that also wakes it up after a pause. */
function prepareSound() {
  audio ??= new AudioContext();
  // Mixes with someone's music instead of stopping it (Safari).
  const { audioSession } = navigator as Navigator & { audioSession?: { type: string } };
  if (audioSession) audioSession.type = 'transient';
  if (audio.state !== 'running') audio.resume().catch(() => {});
}

/** Three short tones. */
function playRestOver() {
  if (audio?.state !== 'running') return;
  for (const [i, pitch] of [880, 880, 1175].entries()) {
    const start = audio.currentTime + i * 0.22;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = pitch;
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.4, start + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
    tone.connect(volume).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 0.2);
  }
}

/**
 * In a browser there is no alarm or notification when the rest is over. So the screen stays on during a
 * workout, and a sound says that it is time for the next set.
 */
export default function WebExtras() {
  const { draft } = useDraft();
  const { rest } = useRest();
  const training = !!draft && draft.phase !== 'checkIn';
  const endsAt = rest?.endsAt;

  useEffect(() => {
    if (!training) return;
    // true: also for taps on buttons, which keep the event to themselves.
    document.addEventListener('click', prepareSound, true);
    return () => document.removeEventListener('click', prepareSound, true);
  }, [training]);

  useEffect(() => {
    const left = (endsAt ?? 0) - Date.now();
    if (left <= 0) return;
    const timer = setTimeout(() => {
      // Much too late when the phone was locked: that is no news any more.
      if (Date.now() - endsAt! < 1500) playRestOver();
    }, left);
    return () => clearTimeout(timer);
  }, [endsAt]);

  useEffect(() => {
    if (!training || !navigator.wakeLock) return;
    let lock: WakeLockSentinel | null = null;
    let stopped = false;

    // The browser lets go of it when Forged is out of sight. Refused in low power mode: then the screen goes off as usual.
    async function keepOn() {
      if (document.visibilityState !== 'visible') return;
      const next = await navigator.wakeLock.request('screen').catch(() => null);
      if (stopped) next?.release();
      else lock = next;
    }
    keepOn();
    document.addEventListener('visibilitychange', keepOn);
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', keepOn);
      lock?.release();
    };
  }, [training]);

  return null;
}
