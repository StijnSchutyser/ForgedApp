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
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../auth/AuthProvider';
import { createSessionFromUrl, hasAuthResult, updatePassword } from '../auth/authActions';
import PrimaryButton from '../components/PrimaryButton';
import StatusHero from '../components/StatusHero';
import TextField, { FieldMessage } from '../components/TextField';
import { Icon } from '../design-system/Icon';
import { colors, icon, layout, space, typography } from '../design-system/theme';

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
        <ActivityIndicator color={colors.textPrimary} />
      </View>
    );
  }

  if (status === 'invalid' || status === 'done') {
    const done = status === 'done';
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <StatusHero
            icon={done ? Check : Clock}
            title={done ? 'Wachtwoord aangepast' : 'Deze link werkt niet meer'}
            body={
              done
                ? 'Je nieuwe wachtwoord is bewaard en je bent ingelogd.'
                : 'De link is verlopen of al gebruikt. Vraag een nieuwe link aan; die blijft een uur geldig.'
            }
          />
        </View>
        <View style={styles.footer}>
          <PrimaryButton
            label={done ? 'Verder naar de app' : 'Nieuwe link aanvragen'}
            onPress={() => router.replace(done ? '/' : '/forgot-password')}
          />
          {!done && (
            <PrimaryButton label="Terug naar inloggen" variant="plain" onPress={() => router.replace('/')} />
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

          <TextField
            label="Nieuw wachtwoord"
            secureTextEntry={!showPassword}
            autoComplete="new-password"
            textContentType="newPassword"
            value={password}
            onChangeText={setPassword}
            autoFocus
            editable={!saving}
            trailing={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Wachtwoord verbergen' : 'Wachtwoord tonen'}
                onPress={() => setShowPassword((v) => !v)}
                hitSlop={space[3]}
              >
                <Icon icon={showPassword ? EyeOff : Eye} size={icon.sizeInline} color={colors.textMuted} />
              </Pressable>
            }
          />
          <TextField
            label="Herhaal nieuw wachtwoord"
            secureTextEntry={!showPassword}
            autoComplete="new-password"
            textContentType="newPassword"
            value={confirm}
            onChangeText={setConfirm}
            onSubmitEditing={save}
            returnKeyType="done"
            editable={!saving}
          />
          {error && <FieldMessage text={error} />}
        </ScrollView>
        <View style={styles.footer}>
          <PrimaryButton label="Wachtwoord opslaan" onPress={save} loading={saving} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  flex: { flex: 1 },
  content: { padding: layout.screenMargin, paddingTop: space[12], gap: space[4] },
  center: { flex: 1, padding: layout.screenMargin, justifyContent: 'center' },
  title: { ...typography.display, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
