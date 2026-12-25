import { router } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../auth/AuthProvider';
import { createSessionFromUrl } from '../../auth/authActions';
import PrimaryButton from '../../components/PrimaryButton';
import StatusHero from '../../components/StatusHero';
import { colors, layout } from '../../design-system/theme';

/** On the web, Google sends the whole page back to here with the login result in the address. */
export default function AuthCallback() {
  const { session } = useAuth();
  const started = useRef(false);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    createSessionFromUrl(window.location.href).then(
      () => setDone(true),
      () => setFailed(true),
    );
  }, []);

  // Wait until the app knows the user is signed in, so the login screen doesn't flash by.
  useEffect(() => {
    if (done && session) router.replace('/');
  }, [done, session]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        {failed ? (
          <StatusHero glow icon={CircleAlert} title="Inloggen is niet gelukt" body="Probeer het opnieuw, of log in met je e-mailadres." />
        ) : (
          <ActivityIndicator color={colors.textPrimary} />
        )}
      </View>
      {failed && <PrimaryButton label="Naar inloggen" onPress={() => router.replace('/')} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, padding: layout.screenMargin, backgroundColor: colors.surfaceCanvas },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
