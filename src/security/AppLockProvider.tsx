import * as LocalAuthentication from 'expo-local-authentication';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState, Platform } from 'react-native';

import { useAuth } from '../auth/AuthProvider';
// Importing supabase installs the global localStorage (backed by expo-sqlite).
import '../lib/supabase';

const STORAGE_KEY = 'forged.appLock.enabled';
/** Lock again when the app was in the background for longer than this. */
const LOCK_AFTER_MS = 60_000;

type AppLockState = {
  /** Lock setting for this device. */
  enabled: boolean;
  locked: boolean;
  /** "Face ID" or "Touch ID" on iOS, "je vingerafdruk" or "gezichtsherkenning" on Android, null when the device has no biometrics set up. */
  biometryLabel: string | null;
  setEnabled: (enabled: boolean) => Promise<boolean>;
  unlock: () => Promise<void>;
};

const AppLockContext = createContext<AppLockState>({
  enabled: false,
  locked: false,
  biometryLabel: null,
  setEnabled: async () => false,
  unlock: async () => {},
});

const ios = Platform.OS === 'ios';

/** Android phones often have both; apps can always use the fingerprint, so that is the one to name. */
async function detectBiometry(): Promise<string | null> {
  const [hasHardware, isEnrolled] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
  ]);
  if (!hasHardware || !isEnrolled) return null;
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  const { FACIAL_RECOGNITION, FINGERPRINT } = LocalAuthentication.AuthenticationType;
  if (!ios) return types.includes(FINGERPRINT) ? 'je vingerafdruk' : 'gezichtsherkenning';
  return types.includes(FACIAL_RECOGNITION) ? 'Face ID' : 'Touch ID';
}

/**
 * Optional app lock: when enabled, the app asks for Face ID / Touch ID when it opens,
 * and again after it was in the background for a minute. The user stays logged in.
 */
export function AppLockProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [enabled, setEnabledState] = useState(() => localStorage.getItem(STORAGE_KEY) === 'true');
  const [locked, setLocked] = useState(enabled);
  const [biometryLabel, setBiometryLabel] = useState<string | null>(null);
  const backgroundedAt = useRef<number | null>(null);

  useEffect(() => {
    detectBiometry().then(setBiometryLabel);
  }, []);

  // No session means nothing to protect (the login screen shows instead).
  useEffect(() => {
    if (!session) setLocked(false);
  }, [session]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      // 'inactive' also fires while the Face ID prompt is open, so only count real backgrounding.
      if (state === 'background') {
        backgroundedAt.current = Date.now();
      } else if (state === 'active' && backgroundedAt.current !== null) {
        const away = Date.now() - backgroundedAt.current;
        backgroundedAt.current = null;
        if (enabled && session && away > LOCK_AFTER_MS) setLocked(true);
      }
    });
    return () => sub.remove();
  }, [enabled, session]);

  const unlock = useCallback(async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Ontgrendel Forged',
      cancelLabel: 'Annuleren',
      fallbackLabel: 'Gebruik toegangscode',
    });
    if (result.success) setLocked(false);
  }, []);

  /** Asks for Face ID once to confirm, then saves the choice. Returns whether it worked. */
  const setEnabled = useCallback(async (value: boolean) => {
    if (value) {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Bevestig om app-vergrendeling aan te zetten',
        cancelLabel: 'Annuleren',
      });
      if (!result.success) return false;
    }
    localStorage.setItem(STORAGE_KEY, String(value));
    setEnabledState(value);
    return true;
  }, []);

  return (
    <AppLockContext.Provider
      value={{ enabled, locked: locked && !!session, biometryLabel, setEnabled, unlock }}
    >
      {children}
    </AppLockContext.Provider>
  );
}

export function useAppLock() {
  return useContext(AppLockContext);
}
