import { Lock } from 'lucide-react-native';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { signOut } from '../auth/authActions';
import PrimaryButton from '../components/PrimaryButton';
import StatusHero from '../components/StatusHero';
import { colors, layout, space } from '../design-system/theme';
import { useAppLock } from './AppLockProvider';

/** Covers the whole app until the user unlocks with Face ID / Touch ID. */
export default function LockScreen() {
  const { unlock, biometryLabel } = useAppLock();
  const label = biometryLabel ?? 'toegangscode';

  // Ask right away, so the user usually doesn't have to tap anything.
  useEffect(() => {
    unlock();
  }, [unlock]);

  return (
    <SafeAreaView style={styles.overlay}>
      <View style={styles.center}>
        <StatusHero glow icon={Lock} title="Forged is vergrendeld" body={`Ontgrendel met ${label} om verder te gaan.`} />
      </View>
      <View style={styles.footer}>
        <PrimaryButton label={`Ontgrendelen met ${label}`} onPress={unlock} />
        <PrimaryButton label="Uitloggen" variant="plain" onPress={() => signOut()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: colors.surfaceCanvas, padding: layout.screenMargin },
  center: { flex: 1, justifyContent: 'center' },
  footer: { gap: space[2] },
});
