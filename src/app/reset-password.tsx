import { Check, Clock, Eye, EyeOff } from 'lucide-react-native';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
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

import { useAuth } from '../auth/AuthProvider';
import { createSessionFromUrl, hasAuthResult, updatePassword } from '../auth/authActions';
import PrimaryButton from '../components/PrimaryButton';
import { colors, controlHeight, radius } from '../theme';

const MIN_LENGTH = 6;

type Status = 'checking' | 'ready' | 'invalid' | 'done';

/**
 * Step 2 of resetting a password. Opened from the link in the reset email:
 * the link signs the user in for a moment, then they choose a new password.
 */
export default function ResetPasswordScreen() {
  const url = Linking.useURL();
  const { session } = useAuth();
  const handledUrl = useRef<string | null>(null);
  const [status, setStatus] = useState<Status>('checking');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Read the tokens from the email link and sign in with them.
  useEffect(() => {
    if (!url || handledUrl.current === url || !hasAuthResult(url)) return;
    handledUrl.current = url;
    createSessionFromUrl(url)
      .then(() => setStatus('ready'))
      .catch(() => setStatus('invalid'));
  }, [url]);

  // Opened without a usable link: only allowed when someone is already signed in.
  useEffect(() => {
    const timer = setTimeout(() => {
      setStatus((current) => (current === 'checking' ? (session ? 'ready' : 'invalid') : current));
    }, 1500);
    return () => clearTimeout(timer);
  }, [session]);

  async function save() {
    if (password.length < MIN_LENGTH) {
      setError(`Kies een wachtwoord van minstens ${MIN_LENGTH} tekens.`);
      return;
    }
    if (password !== confirm) {
      setError('De twee wachtwoorden zijn niet hetzelfde.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await updatePassword(password);
      setStatus('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Opslaan mislukt. Probeer het opnieuw.');
    } finally {
      setSaving(false);
    }
  }

  if (status === 'checking') {
    return (
      <View style={[styles.safe, styles.center]}>
        <ActivityIndicator color={colors.text} />
      </View>
    );
  }

  if (status === 'invalid' || status === 'done') {
    const done = status === 'done';
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <View style={styles.iconCircle}>
            {done ? (
              <Check size={32} color={colors.onPrimary} />
            ) : (
              <Clock size={32} color={colors.onPrimary} />
            )}
          </View>
          <Text style={[styles.title, styles.centerText]}>
            {done ? 'Wachtwoord aangepast' : 'Deze link werkt niet meer'}
          </Text>
          <Text style={[styles.body, styles.centerText]}>
            {done
              ? 'Je nieuwe wachtwoord is bewaard en je bent ingelogd.'
              : 'De link is verlopen of al gebruikt. Vraag een nieuwe link aan; die blijft een uur geldig.'}
          </Text>
        </View>
        <View style={styles.footer}>
          <PrimaryButton
            label={done ? 'Verder naar de app' : 'Nieuwe link aanvragen'}
            onPress={() => router.replace(done ? '/' : '/forgot-password')}
          />
          {!done && (
            <Pressable accessibilityRole="button" onPress={() => router.replace('/')} hitSlop={8}>
              <Text style={styles.link}>Terug naar inloggen</Text>
            </Pressable>
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title} accessibilityRole="header">
            Kies een nieuw wachtwoord
          </Text>
          <Text style={styles.body}>
            {session?.user.email ? `Voor ${session.user.email}. ` : ''}Minstens {MIN_LENGTH} tekens.
          </Text>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputFlex}
              placeholder="Nieuw wachtwoord"
              placeholderTextColor={colors.textMuted}
              secureTextEntry={!showPassword}
              autoComplete="new-password"
              textContentType="newPassword"
              value={password}
              onChangeText={setPassword}
              autoFocus
              editable={!saving}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Wachtwoord verbergen' : 'Wachtwoord tonen'}
              onPress={() => setShowPassword((v) => !v)}
              hitSlop={8}
            >
              {showPassword ? (
                <EyeOff size={22} color={colors.textMuted} />
              ) : (
                <Eye size={22} color={colors.textMuted} />
              )}
            </Pressable>
          </View>
          <TextInput
            style={styles.input}
            placeholder="Herhaal nieuw wachtwoord"
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            autoComplete="new-password"
            textContentType="newPassword"
            value={confirm}
            onChangeText={setConfirm}
            onSubmitEditing={save}
            returnKeyType="done"
            editable={!saving}
          />
          {error && <Text style={styles.error}>{error}</Text>}
        </ScrollView>
        <View style={styles.footer}>
          <PrimaryButton label="Wachtwoord opslaan" onPress={save} loading={saving} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: 24, paddingTop: 48, gap: 12 },
  center: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 12 },
  centerText: { textAlign: 'center' },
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
  body: { fontSize: 15, lineHeight: 21, color: colors.textMuted, marginBottom: 8 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: controlHeight,
    borderRadius: radius,
    backgroundColor: colors.inputBackground,
    paddingHorizontal: 16,
    gap: 8,
  },
  inputFlex: { flex: 1, height: '100%', fontSize: 16, color: colors.text },
  input: {
    height: controlHeight,
    borderRadius: radius,
    backgroundColor: colors.inputBackground,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.text,
  },
  error: { color: colors.error, fontSize: 14 },
  footer: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 8, gap: 14 },
  link: { textAlign: 'center', fontSize: 15, fontWeight: '600', color: colors.textMuted },
});
