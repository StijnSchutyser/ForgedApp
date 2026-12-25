import { useEffect } from 'react';
import { AppState } from 'react-native';

/** How often to look while the app is open. */
const CHECK_MS = 60_000;

/** Runs check right away, when the app comes back, and every minute while it is open. */
export function useRegularCheck(check: () => void) {
  useEffect(() => {
    check();
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') check();
    }, CHECK_MS);
    return () => {
      appState.remove();
      clearInterval(timer);
    };
  }, [check]);
}
