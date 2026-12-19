import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { sendPasswordReset } from '../auth/authActions';
import PrimaryButton from '../components/PrimaryButton';
import { colors, controlHeight, radius } from '../theme';

/** Step 1 of resetting a password: ask for the email address and send the reset link. */
export default function ForgotPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address)) {
      setError('Vul een geldig e-mailadres in.');
      return;
    }
    setSending(true);
    setError(null);
    try {
      await sendPasswordReset(address);
      setSentTo(address);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Versturen mislukt. Probeer het opnieuw.');
    } finally {
      setSending(false);
    }
  }

  if (sentTo) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.center}>
          <View style={styles.iconCircle}>
            <Ionicons name="mail-outline" size={32} color={colors.onPrimary} />
          </View>
          <Text style={[styles.title, styles.centerText]}>Check je mailbox</Text>
          <Text style={[styles.body, styles.centerText]}>
            Als er een account bestaat voor {sentTo}, ontvang je een mail met een link om een nieuw
            wachtwoord te kiezen. Open die link op deze telefoon.
          </Text>
          <Text style={styles.hint}>Niets ontvangen? Kijk ook in je spam, of probeer het over een paar minuten opnieuw.</Text>
        </View>
        <View style={styles.footer}>
          <PrimaryButton label="Terug naar inloggen" onPress={() => router.back()} />
          <Pressable accessibilityRole="button" onPress={() => setSentTo(null)} hitSlop={8}>
            <Text style={styles.link}>Ander e-mailadres gebruiken</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title} accessibilityRole="header">
            Wachtwoord vergeten?
          </Text>
          <Text style={styles.body}>
            Vul je e-mailadres in. We sturen je een link om een nieuw wachtwoord te kiezen.
          </Text>
          <TextInput
            style={styles.input}
            placeholder="E-mailadres"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            value={email}
            onChangeText={setEmail}
            onSubmitEditing={send}
            returnKeyType="send"
            autoFocus={!params.email}
            editable={!sending}
          />
          {error && <Text style={styles.error}>{error}</Text>}
        </ScrollView>
        <View style={styles.footer}>
          <PrimaryButton label="Link versturen" onPress={send} loading={sending} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: 24, gap: 16 },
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
  title: { fontSize: 28, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  body: { fontSize: 15, lineHeight: 21, color: colors.textMuted },
  centerText: { textAlign: 'center' },
  hint: { fontSize: 13, lineHeight: 18, color: colors.textMuted, textAlign: 'center', marginTop: 8 },
  input: {
    height: controlHeight,
    borderRadius: radius,
    backgroundColor: colors.inputBackground,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.text,
    marginTop: 8,
  },
  error: { color: colors.error, fontSize: 14 },
  footer: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 8, gap: 14 },
  link: { textAlign: 'center', fontSize: 15, fontWeight: '600', color: colors.textMuted },
});
