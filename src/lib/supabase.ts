import 'expo-sqlite/localStorage/install';
import { createClient, type Session } from '@supabase/supabase-js';
import { AppState } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

// False until both values are filled in .env.local. The app then shows a setup
// screen instead of crashing.
export const isSupabaseConfigured = supabaseUrl.length > 0 && supabasePublishableKey.length > 0;

// createClient throws on an empty URL, so use a harmless placeholder until configured.
const url = isSupabaseConfigured ? supabaseUrl : 'https://not-configured.supabase.co';
const publishableKey = isSupabaseConfigured ? supabasePublishableKey : 'not-configured';

/** Where the session is kept. The default name of Supabase: another name would sign everyone out. */
const SESSION_KEY = `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;

/**
 * The session as it was kept on this device, also when it has to be renewed first. Without a connection
 * Supabase can't renew it and says there is none, while the user never signed out.
 */
export function savedSession(): Session | null {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null') as Session | null;
    return session?.refresh_token && session.user?.id ? session : null;
  } catch {
    return null;
  }
}

/**
 * While a session can't be renewed, Supabase asks for data as if nobody is signed in, and gets an empty
 * answer: no profile, no plans. That would look like a new account, so it counts as a failed request.
 */
const fetchSignedIn: typeof fetch = async (input, init) => {
  const anonymous = new Headers(init?.headers).get('Authorization') === `Bearer ${publishableKey}`;
  if (anonymous && String(input).includes('/rest/v1/') && savedSession()) throw new TypeError('Network request failed');
  return fetch(input, init);
};

export const supabase = createClient(
  url,
  publishableKey,
  {
    auth: {
      storage: localStorage,
      storageKey: SESSION_KEY,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
    global: { fetch: fetchSignedIn },
  },
);

// Only refresh the session while the app is in the foreground.
AppState.addEventListener('change', (state) => {
  if (!isSupabaseConfigured) return;
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});

/**
 * True when a table, column or function isn't there: some SQL in supabase/migrations hasn't run yet.
 * supabase/check.sql shows which.
 */
export function isDatabaseBehind(error: unknown) {
  const code = (error as { code?: string } | null)?.code;
  const behind = !!code && ['PGRST202', 'PGRST204', 'PGRST205', '42P01', '42703', '42883'].includes(code);
  // The user only reads that it doesn't work now. Whoever runs the app from a computer reads why here.
  if (behind) console.warn('De database mist een update. Voer supabase/check.sql uit om te zien welke.', error);
  return behind;
}

