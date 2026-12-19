import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '../auth/AuthProvider';
import { signOut } from '../auth/authActions';
import PrimaryButton from '../components/PrimaryButton';
import { isSupabaseConfigured } from '../lib/supabase';
import { ProfileProvider, useProfile } from '../profile/ProfileProvider';
import SetupNeededScreen from '../screens/SetupNeededScreen';
import { AppLockProvider, useAppLock } from '../security/AppLockProvider';
import LockScreen from '../security/LockScreen';
import { colors } from '../theme';

/**
 * Decides which part of the app is reachable:
 * logged out -> login, logged in without profile -> onboarding, otherwise -> tabs.
 * Expo Router moves to the right screen by itself when these conditions change.
 */
function RootNavigator() {
  const { session, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading, error, refresh } = useProfile();
  const { locked } = useAppLock();

  const signedIn = !!session;
  const onboarded = !!profile?.onboarding_completed_at;
  const busy = authLoading || (signedIn && profileLoading && !profile);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="login" />
          <Stack.Screen
            name="forgot-password"
            options={{
              headerShown: true,
              title: '',
              headerShadowVisible: false,
              headerTintColor: colors.text,
              headerStyle: { backgroundColor: colors.background },
              headerBackButtonDisplayMode: 'minimal',
            }}
          />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && !onboarded}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && onboarded}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="profile-edit/[field]" options={{ presentation: 'modal' }} />
        </Stack.Protected>
        {/*
          Opened from email links; reachable signed in or out (the link signs you in).
          Keep these last: when the router falls back to "the first available screen",
          it must land on login, onboarding or the tabs, not on one of these.
        */}
        <Stack.Screen name="reset-password" />
        <Stack.Screen name="auth/confirm" />
        <Stack.Screen name="auth/callback" />
      </Stack>

      {/* Overlays: drawn on top of the navigator so it stays mounted. */}
      {signedIn && error && !busy && (
        <View style={[styles.overlay, styles.padded]}>
          <Text style={styles.errorTitle}>Je profiel kon niet geladen worden</Text>
          <Text style={styles.errorBody}>{error}</Text>
          <PrimaryButton label="Opnieuw proberen" onPress={refresh} />
          <Text style={styles.link} onPress={() => signOut()} accessibilityRole="button">
            Uitloggen
          </Text>
        </View>
      )}
      {busy && (
        <View style={styles.overlay}>
          <ActivityIndicator color={colors.text} />
        </View>
      )}
      {locked && <LockScreen />}
    </>
  );
}

export default function RootLayout() {
  if (!isSupabaseConfigured) return <SetupNeededScreen />;

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ProfileProvider>
          <AppLockProvider>
            <RootNavigator />
            <StatusBar style="dark" />
          </AppLockProvider>
        </ProfileProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  padded: { padding: 24, gap: 12, alignItems: 'stretch' },
  errorTitle: { fontSize: 20, fontWeight: '700', color: colors.text, textAlign: 'center' },
  errorBody: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: 12 },
  link: { textAlign: 'center', fontSize: 15, fontWeight: '600', color: colors.textMuted, padding: 8 },
});
