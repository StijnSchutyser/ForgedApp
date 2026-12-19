import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../auth/AuthProvider';
import { signOut } from '../auth/authActions';
import { colors, controlHeight, radius } from '../theme';

// Temporary home screen: proves the login works. The workout screens come here later.
export default function HomeScreen() {
  const { session } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const user = session?.user;
  const name = (user?.user_metadata?.full_name as string | undefined) ?? user?.email ?? 'sporter';
  const provider = (user?.app_metadata?.provider as string | undefined) ?? 'email';

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Welkom, {name}</Text>
        <Text style={styles.subtitle}>Je bent ingelogd via {provider}.</Text>
        {error && <Text style={styles.error}>{error}</Text>}
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, pressed && styles.dimmed]}
          onPress={() =>
            signOut().catch((e) => setError(e instanceof Error ? e.message : 'Uitloggen mislukt.'))
          }
        >
          <Text style={styles.buttonText}>Uitloggen</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 16, color: colors.textMuted, marginBottom: 12 },
  error: { color: colors.error, fontSize: 14 },
  button: {
    height: controlHeight,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: colors.text, fontSize: 16, fontWeight: '600' },
  dimmed: { opacity: 0.6 },
});
