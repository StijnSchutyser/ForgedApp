import 'expo-sqlite/localStorage/install';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

// False until both values are filled in .env.local. The app then shows a setup
// screen instead of crashing.
export const isSupabaseConfigured = supabaseUrl.length > 0 && supabasePublishableKey.length > 0;

export const supabase = createClient(
  // createClient throws on an empty URL, so use a harmless placeholder until configured.
  isSupabaseConfigured ? supabaseUrl : 'https://not-configured.supabase.co',
  isSupabaseConfigured ? supabasePublishableKey : 'not-configured',
  {
    auth: {
      storage: localStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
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

