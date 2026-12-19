import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { signOut } from '../auth/authActions';
import PrimaryButton from '../components/PrimaryButton';
import { colors } from '../theme';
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
        <View style={styles.iconCircle}>
          <Ionicons name="lock-closed" size={32} color={colors.onPrimary} />
        </View>
        <Text style={styles.title}>Forged is vergrendeld</Text>
        <Text style={styles.body}>Ontgrendel met {label} om verder te gaan.</Text>
      </View>
      <View style={styles.footer}>
        <PrimaryButton label={`Ontgrendelen met ${label}`} onPress={unlock} />
        <Pressable accessibilityRole="button" onPress={() => signOut()} hitSlop={8}>
          <Text style={styles.link}>Uitloggen</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: colors.background, padding: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  body: { fontSize: 15, color: colors.textMuted, textAlign: 'center' },
  footer: { gap: 16 },
  link: { textAlign: 'center', fontSize: 15, fontWeight: '600', color: colors.textMuted },
});
