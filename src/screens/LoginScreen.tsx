import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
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

import {
  AuthCancelled,
  signInWithApple,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '../auth/authActions';
import { colors, controlHeight, radius } from '../theme';

type Mode = 'signIn' | 'signUp';
type Busy = 'email' | 'google' | 'apple' | null;

export default function LoginScreen() {
  const [mode, setMode] = useState<Mode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [appleAvailable, setAppleAvailable] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'ios') {
      AppleAuthentication.isAvailableAsync().then(setAppleAvailable);
    }
  }, []);

  async function run(kind: Exclude<Busy, null>, action: () => Promise<void>) {
    setError(null);
    setNotice(null);
    setBusy(kind);
    try {
      await action();
    } catch (e) {
      if (!(e instanceof AuthCancelled)) {
        setError(e instanceof Error ? e.message : 'Er ging iets mis. Probeer het opnieuw.');
      }
    } finally {
      setBusy(null);
    }
  }

  function onSubmitEmail() {
    if (!email.trim() || !password) {
      setError('Vul je e-mailadres en wachtwoord in.');
      return;
    }
    run('email', async () => {
      if (mode === 'signIn') {
        await signInWithEmail(email.trim(), password);
      } else {
        const needsConfirmation = await signUpWithEmail(email.trim(), password);
        if (needsConfirmation) {
          setNotice('Bijna klaar! Open de mail die we stuurden op deze telefoon en tik op de knop. De app opent dan en je bent meteen ingelogd.');
          setMode('signIn');
        }
      }
    });
  }

  const isSignIn = mode === 'signIn';
  const disabled = busy !== null;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Forged</Text>
          <Text style={styles.subtitle}>
            {isSignIn ? 'Log in om verder te gaan met je workouts.' : 'Maak een account aan om te starten.'}
          </Text>

          <View style={styles.form}>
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
              editable={!disabled}
            />
            <TextInput
              style={styles.input}
              placeholder="Wachtwoord"
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              autoComplete={isSignIn ? 'current-password' : 'new-password'}
              textContentType={isSignIn ? 'password' : 'newPassword'}
              value={password}
              onChangeText={setPassword}
              onSubmitEditing={onSubmitEmail}
              editable={!disabled}
            />

            {isSignIn && (
              <Pressable
                accessibilityRole="link"
                onPress={() =>
                  router.push({ pathname: '/forgot-password', params: { email: email.trim() } })
                }
                disabled={disabled}
                hitSlop={8}
                style={styles.forgotButton}
              >
                <Text style={styles.forgotText}>Wachtwoord vergeten?</Text>
              </Pressable>
            )}

            {error && <Text style={styles.error}>{error}</Text>}
            {notice && <Text style={styles.notice}>{notice}</Text>}

            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [styles.primaryButton, (pressed || disabled) && styles.dimmed]}
              onPress={onSubmitEmail}
              disabled={disabled}
            >
              {busy === 'email' ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <Text style={styles.primaryButtonText}>{isSignIn ? 'Inloggen' : 'Account aanmaken'}</Text>
              )}
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setMode(isSignIn ? 'signUp' : 'signIn');
                setError(null);
                setNotice(null);
              }}
              disabled={disabled}
              hitSlop={8}
            >
              <Text style={styles.switchText}>
                {isSignIn ? 'Nog geen account? ' : 'Al een account? '}
                <Text style={styles.switchLink}>{isSignIn ? 'Account aanmaken' : 'Inloggen'}</Text>
              </Text>
            </Pressable>
          </View>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>of</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.form}>
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [styles.googleButton, (pressed || disabled) && styles.dimmed]}
              onPress={() => run('google', signInWithGoogle)}
              disabled={disabled}
            >
              {busy === 'google' ? (
                <ActivityIndicator color={colors.text} />
              ) : (
                <>
                  <Text style={styles.googleG}>G</Text>
                  <Text style={styles.googleButtonText}>Doorgaan met Google</Text>
                </>
              )}
            </Pressable>

            {appleAvailable && (
              <View pointerEvents={disabled ? 'none' : 'auto'} style={disabled && styles.dimmed}>
                <AppleAuthentication.AppleAuthenticationButton
                  buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                  buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                  cornerRadius={radius}
                  style={styles.appleButton}
                  onPress={() => run('apple', signInWithApple)}
                />
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 24 },
  title: { fontSize: 40, fontWeight: '800', color: colors.text, letterSpacing: -1 },
  subtitle: { fontSize: 16, color: colors.textMuted, marginTop: -16 },
  form: { gap: 12 },
  input: {
    height: controlHeight,
    borderRadius: radius,
    backgroundColor: colors.inputBackground,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.text,
  },
  error: { color: colors.error, fontSize: 14 },
  notice: { color: colors.success, fontSize: 14 },
  primaryButton: {
    height: controlHeight,
    borderRadius: radius,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '600' },
  forgotButton: { alignSelf: 'flex-end' },
  forgotText: { color: colors.text, fontSize: 14, fontWeight: '600' },
  switchText: { textAlign: 'center', color: colors.textMuted, fontSize: 14, marginTop: 4 },
  switchLink: { color: colors.text, fontWeight: '600' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dividerLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  dividerText: { color: colors.textMuted, fontSize: 14 },
  googleButton: {
    height: controlHeight,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  googleG: { fontSize: 18, fontWeight: '700', color: '#4285F4' },
  googleButtonText: { color: colors.text, fontSize: 16, fontWeight: '600' },
  appleButton: { width: '100%', height: controlHeight },
  dimmed: { opacity: 0.6 },
});
