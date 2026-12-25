import * as AppleAuthentication from 'expo-apple-authentication';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BriefcaseBusiness, MailCheck } from 'lucide-react-native';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AuthCancelled,
  signInWithApple,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '../auth/authActions';
import FloatingPanel from '../components/FloatingPanel';
import Glow from '../components/Glow';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { ListRow, ListSection } from '../components/List';
import IconTile from '../components/IconTile';
import PasswordField from '../components/PasswordField';
import PrimaryButton, { LARGE_HEIGHT } from '../components/PrimaryButton';
import TextField, { FieldMessage } from '../components/TextField';
import { Icon } from '../design-system/Icon';
import { colors, icon, layout, radius, space, typography } from '../design-system/theme';
import { usePro } from '../pro/ProProvider';
import { authErrorCode, errorText } from '../lib/errors';

type Mode = 'signIn' | 'signUp';
const MIN_PASSWORD = 6;

type Busy = 'email' | 'google' | 'apple' | null;

/** Which fields get a red edge, by the code of the error. */
const WRONG_FIELDS: Record<string, { email?: boolean; password?: boolean } | undefined> = {
  invalid_credentials: { email: true, password: true },
  user_already_exists: { email: true },
  email_exists: { email: true },
  email_address_invalid: { email: true },
  validation_failed: { email: true },
  email_address_not_authorized: { email: true },
  weak_password: { password: true },
};

export default function LoginScreen() {
  const [mode, setMode] = useState<Mode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);
  /** The fields the error is about. */
  const [wrong, setWrong] = useState<{ email?: boolean; password?: boolean }>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [appleAvailable, setAppleAvailable] = useState(false);

  useEffect(() => {
    // Our own build can only do this with usesAppleSignIn in app.json, which needs a certificate
    // from Apple (see TODO.md). Expo Go always can.
    const allowed =
      Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
      Constants.expoConfig?.ios?.usesAppleSignIn;
    if (Platform.OS === 'ios' && allowed) {
      AppleAuthentication.isAvailableAsync().then(setAppleAvailable);
    }
  }, []);

  // Just chose Forged voor professionals in the sheet: most trainers start with a new account.
  const { wantsPro, setWantsPro } = usePro();
  const choseBefore = useRef(wantsPro);
  useEffect(() => {
    if (wantsPro && !choseBefore.current) setMode('signUp');
    choseBefore.current = wantsPro;
  }, [wantsPro]);

  function fail(message: string, fields: typeof wrong = {}) {
    setError(message);
    setWrong(fields);
  }

  /** Correcting a field takes its red edge away. */
  function edit(field: keyof typeof wrong, value: string) {
    if (field === 'email') setEmail(value);
    else setPassword(value);
    setWrong((now) => ({ ...now, [field]: false }));
  }

  async function run(kind: Exclude<Busy, null>, action: () => Promise<void>) {
    setError(null);
    setWrong({});
    setNotice(null);
    setBusy(kind);
    try {
      await action();
    } catch (e) {
      if (!(e instanceof AuthCancelled)) {
        fail(errorText(e), WRONG_FIELDS[authErrorCode(e) ?? '']);
      }
    } finally {
      setBusy(null);
    }
  }

  function onSubmitEmail() {
    if (!email.trim() || !password) {
      fail('Vul je e-mailadres en wachtwoord in.', { email: !email.trim(), password: !password });
      return;
    }
    if (mode === 'signUp' && password.length < MIN_PASSWORD) {
      fail(`Kies een wachtwoord van minstens ${MIN_PASSWORD} tekens.`, { password: true });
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
  const subtitle = wantsPro
    ? isSignIn
      ? 'Log in om je professionele account te starten.'
      : 'Maak een account aan en start als professional.'
    : isSignIn
      ? 'Log in om verder te gaan met je workouts.'
      : 'Maak een account aan om te starten.';

  return (
    <SafeAreaView style={styles.safe}>
      <View style={StyleSheet.absoluteFill}>
        <Glow tone="hero" />
      </View>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Image
              source={require('../../assets/splash/forged-splash-mark.png')}
              style={styles.mark}
              accessibilityIgnoresInvertColors
              accessible={false}
            />
            <Text style={styles.title} accessibilityRole="header">
              Forged
            </Text>
            <Text style={styles.subtitle}>
              {subtitle}
            </Text>
          </View>

          <FloatingPanel>
            <View style={styles.form}>
              <TextField
                label="E-mailadres"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                textContentType="emailAddress"
                value={email}
                onChangeText={(text) => edit('email', text)}
                invalid={wrong.email}
                editable={!disabled}
              />
              <PasswordField
                label="Wachtwoord"
                hint={isSignIn ? undefined : `Minstens ${MIN_PASSWORD} tekens`}
                autoComplete={isSignIn ? 'current-password' : 'new-password'}
                textContentType={isSignIn ? 'password' : 'newPassword'}
                value={password}
                onChangeText={(text) => edit('password', text)}
                invalid={wrong.password}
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
                  hitSlop={space[3]}
                  style={styles.forgotButton}
                >
                  <Text style={styles.link}>Wachtwoord vergeten?</Text>
                </Pressable>
              )}

              {error && <FieldMessage text={error} />}
              {notice && (
                <View style={styles.notice} accessibilityRole="alert">
                  <Icon icon={MailCheck} size={icon.sizeInline} color={colors.success} />
                  <Text style={styles.noticeText}>{notice}</Text>
                </View>
              )}

              <PrimaryButton
                label={isSignIn ? 'Inloggen' : 'Account aanmaken'}
                onPress={onSubmitEmail}
                loading={busy === 'email'}
                disabled={disabled && busy !== 'email'}
              />

              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setMode(isSignIn ? 'signUp' : 'signIn');
                  setError(null);
                  setWrong({});
                  setNotice(null);
                }}
                disabled={disabled}
                hitSlop={space[3]}
              >
                <Text style={styles.switchText}>
                  {isSignIn ? 'Nog geen account? ' : 'Al een account? '}
                  <Text style={styles.link}>{isSignIn ? 'Account aanmaken' : 'Inloggen'}</Text>
                </Text>
              </Pressable>
            </View>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>of</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.form}>
              <GoogleSignInButton
                onPress={() => run('google', signInWithGoogle)}
                loading={busy === 'google'}
                disabled={disabled && busy !== 'google'}
              />

              {appleAvailable && (
                <View pointerEvents={disabled ? 'none' : 'auto'} style={disabled && styles.dimmed}>
                  <AppleAuthentication.AppleAuthenticationButton
                    buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                    buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
                    cornerRadius={radius.md}
                    style={styles.appleButton}
                    onPress={() => run('apple', signInWithApple)}
                  />
                </View>
              )}
            </View>
          </FloatingPanel>

          <ListSection>
            {wantsPro ? (
              <ListRow
                label="Professioneel account"
                detail="Start zodra je ingelogd bent"
                leading={<IconTile icon={BriefcaseBusiness} tone="ember" />}
                trailing={<Text style={styles.link}>Annuleren</Text>}
                accessibilityHint="Annuleert het professionele account"
                onPress={() => setWantsPro(false)}
                disabled={disabled}
              />
            ) : (
              <ListRow
                label="Forged voor professionals"
                detail="Volg je klanten op als personal trainer"
                leading={<IconTile icon={BriefcaseBusiness} />}
                onPress={() => router.push('/pro-info')}
                disabled={disabled}
              />
            )}
          </ListSection>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: layout.screenMargin, gap: space[6] },
  header: { alignItems: 'center', gap: space[2] },
  // The splash mark is 1024 × 698; keep its proportions.
  mark: { width: space[12] * 1.5, height: (space[12] * 1.5 * 698) / 1024, marginBottom: space[2] },
  title: { ...typography.display, color: colors.textPrimary, textAlign: 'center' },
  subtitle: { ...typography.body, color: colors.textPrimary, textAlign: 'center' },
  form: { gap: space[3] },
  notice: { flexDirection: 'row', gap: space[2], alignItems: 'flex-start' },
  noticeText: { ...typography.body, flex: 1, color: colors.textPrimary },
  forgotButton: { alignSelf: 'flex-end' },
  link: { ...typography.labelLg, color: colors.textPrimary, textDecorationLine: 'underline' },
  switchText: { ...typography.body, textAlign: 'center', color: colors.textSecondary, marginTop: space[1] },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  dividerLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.borderDivider },
  dividerText: { ...typography.label, color: colors.textMuted },
  appleButton: { width: '100%', height: LARGE_HEIGHT },
  dimmed: { opacity: 0.38 },
});
