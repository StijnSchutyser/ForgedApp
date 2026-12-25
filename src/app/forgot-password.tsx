import { Mail } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { sendPasswordReset } from '../auth/authActions';
import PrimaryButton from '../components/PrimaryButton';
import StatusHero from '../components/StatusHero';
import TextField from '../components/TextField';
import { colors, layout, space, typography } from '../design-system/theme';
import { errorText } from '../lib/errors';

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
      setError(errorText(e, 'Versturen mislukt. Probeer het opnieuw.'));
    } finally {
      setSending(false);
    }
  }

  if (sentTo) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.center}>
          <StatusHero glow
            icon={Mail}
            title="Check je mailbox"
            body={`Als er een account bestaat voor ${sentTo}, ontvang je een mail met een link om een nieuw wachtwoord te kiezen. Open die link op deze telefoon.`}
            hint="Niets ontvangen? Kijk ook in je spam, of probeer het over een paar minuten opnieuw."
          />
        </View>
        <View style={styles.footer}>
          <PrimaryButton label="Terug naar inloggen" onPress={() => router.back()} />
          <PrimaryButton label="Ander e-mailadres gebruiken" variant="plain" onPress={() => setSentTo(null)} />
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
          <TextField
            label="E-mailadres"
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
            error={error}
          />
        </ScrollView>
        <View style={styles.footer}>
          <PrimaryButton label="Link versturen" onPress={send} loading={sending} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  flex: { flex: 1 },
  content: { padding: layout.screenMargin, gap: space[4] },
  center: { flex: 1, padding: layout.screenMargin, justifyContent: 'center' },
  title: { ...typography.display, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
