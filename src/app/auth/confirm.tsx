import Ionicons from '@expo/vector-icons/Ionicons';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../auth/AuthProvider';
import { createSessionFromUrl, hasAuthResult } from '../../auth/authActions';
import PrimaryButton from '../../components/PrimaryButton';
import { colors } from '../../theme';

/**
 * Opened from the link in the "confirm your email" mail. The link confirms the
 * account and signs the user in; then the app continues (to onboarding for new users).
 */
export default function ConfirmEmailScreen() {
  const url = Linking.useURL();
  const { session } = useAuth();
  const handledUrl = useRef<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!url || handledUrl.current === url || !hasAuthResult(url)) return;
    handledUrl.current = url;
    createSessionFromUrl(url)
      .then(() => setConfirmed(true))
      .catch(() => setFailed(true));
  }, [url]);

  // Continue once the app knows the user is signed in, so the router picks the right screen.
  useEffect(() => {
    if (confirmed && session) router.replace('/');
  }, [confirmed, session]);

  // Opened without a usable link: continue if already signed in, otherwise show the error.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (handledUrl.current) return;
      if (session) router.replace('/');
      else setFailed(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, [session]);

  if (!failed) {
    return (
      <View style={[styles.safe, styles.center]}>
        <ActivityIndicator color={colors.text} />
        <Text style={styles.body}>Je e-mailadres wordt bevestigd…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <View style={styles.iconCircle}>
          <Ionicons name="time-outline" size={32} color={colors.onPrimary} />
        </View>
        <Text style={styles.title}>Deze link werkt niet meer</Text>
        <Text style={styles.body}>
          De link is verlopen of al gebruikt. Misschien is je e-mailadres al bevestigd: probeer dan
          gewoon in te loggen.
        </Text>
      </View>
      <View style={styles.footer}>
        <PrimaryButton label="Naar inloggen" onPress={() => router.replace('/')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 12 },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, letterSpacing: -0.5, textAlign: 'center' },
  body: { fontSize: 15, lineHeight: 21, color: colors.textMuted, textAlign: 'center' },
  footer: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 8 },
});
