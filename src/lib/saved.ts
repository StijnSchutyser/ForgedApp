import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

// Importing supabase installs the global localStorage (backed by expo-sqlite).
import './supabase';

/**
 * What was loaded last, kept on the device per account, so the app opens and a workout can start
 * without a connection. Only a copy: whatever Supabase answers always replaces it.
 */
type Kind = 'profile' | 'plans' | 'workouts' | 'pro';

const KINDS: Kind[] = ['profile', 'plans', 'workouts', 'pro'];
const keyOf = (kind: Kind, userId: string) => `forged.saved.${kind}.${userId}`;

/** undefined when nothing was kept yet. */
export function readSaved<T>(kind: Kind, userId: string | null): T | undefined {
  if (!userId) return undefined;
  try {
    return JSON.parse(localStorage.getItem(keyOf(kind, userId)) ?? 'null') ?? undefined;
  } catch {
    return undefined;
  }
}

export function keepSaved(kind: Kind, userId: string, value: unknown) {
  const key = keyOf(kind, userId);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Full (a browser allows about 5 MB). An old copy would be wrong, so rather none.
    localStorage.removeItem(key);
  }
}

/** Signed out: nothing of this account stays readable for the next one on this device. */
export function forgetSaved(userId: string) {
  for (const kind of KINDS) localStorage.removeItem(keyOf(kind, userId));
}

/** Tries again when the app comes back or the connection returns, as long as the last attempt failed. */
export function useRetry(failed: boolean, retry: () => void) {
  useEffect(() => {
    if (!failed) return;
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') retry();
    });
    if (Platform.OS === 'web') window.addEventListener('online', retry);
    return () => {
      appState.remove();
      if (Platform.OS === 'web') window.removeEventListener('online', retry);
    };
  }, [failed, retry]);
}
