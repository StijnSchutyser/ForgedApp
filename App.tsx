import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/auth/AuthProvider';
import PrimaryButton from './src/components/PrimaryButton';
import { isSupabaseConfigured } from './src/lib/supabase';
import OnboardingFlow from './src/onboarding/OnboardingFlow';
import { ProfileProvider, useProfile } from './src/profile/ProfileProvider';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import SetupNeededScreen from './src/screens/SetupNeededScreen';
import { colors } from './src/theme';

function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.text} />
    </View>
  );
}

/** Signed in: show onboarding the first time, otherwise the app itself. */
function SignedIn() {
  const { profile, loading, error, refresh } = useProfile();

  if (error) {
    return (
      <View style={[styles.center, styles.padded]}>
        <Text style={styles.errorTitle}>Je profiel kon niet geladen worden</Text>
        <Text style={styles.errorBody}>{error}</Text>
        <PrimaryButton label="Opnieuw proberen" onPress={refresh} />
      </View>
    );
  }
  if (loading && !profile) return <Loading />;
  if (!profile?.onboarding_completed_at) return <OnboardingFlow onFinished={refresh} />;
  return <HomeScreen />;
}

function Root() {
  const { session, loading } = useAuth();

  if (!isSupabaseConfigured) return <SetupNeededScreen />;
  if (loading) return <Loading />;
  return session ? <SignedIn /> : <LoginScreen />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ProfileProvider>
          <Root />
          <StatusBar style="dark" />
        </ProfileProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  padded: { padding: 24, gap: 12, alignItems: 'stretch' },
  errorTitle: { fontSize: 20, fontWeight: '700', color: colors.text, textAlign: 'center' },
  errorBody: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: 12 },
});
