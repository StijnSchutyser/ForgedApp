import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../auth/AuthProvider';
import { signOut } from '../auth/authActions';
import { cmToInches, formatFeetInches, formatKg, kgToLb } from '../onboarding/units';
import { useProfile } from '../profile/ProfileProvider';
import { GOALS } from '../profile/types';
import { colors, controlHeight, radius } from '../theme';

// Temporary home screen: proves login and onboarding work. The workout screens come here later.
export default function HomeScreen() {
  const { session } = useAuth();
  const { profile } = useProfile();
  const [error, setError] = useState<string | null>(null);
  const user = session?.user;
  const name = (user?.user_metadata?.full_name as string | undefined) ?? user?.email ?? 'sporter';
  const provider = (user?.app_metadata?.provider as string | undefined) ?? 'email';

  const metric = profile?.unit_system !== 'imperial';
  const rows: [string, string][] = profile
    ? [
        ['Geslacht', profile.gender === 'female' ? 'Vrouw' : profile.gender === 'male' ? 'Man' : 'Niet opgegeven'],
        ['Leeftijd', profile.age === null ? 'Niet opgegeven' : `${profile.age} jaar`],
        [
          'Lengte',
          profile.height_cm === null
            ? '–'
            : metric
              ? `${Math.round(profile.height_cm)} cm`
              : formatFeetInches(cmToInches(profile.height_cm)),
        ],
        [
          'Gewicht',
          profile.weight_kg === null
            ? 'Weet ik niet'
            : metric
              ? `${formatKg(profile.weight_kg)} kg`
              : `${kgToLb(profile.weight_kg)} lb`,
        ],
        [
          'Doelen',
          GOALS.filter((g) => profile.goals.includes(g.key))
            .map((g) => g.label)
            .join(', ') || '–',
        ],
      ]
    : [];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Welkom, {name}</Text>
        <Text style={styles.subtitle}>Je bent ingelogd via {provider}.</Text>

        <View style={styles.card}>
          {rows.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.rowLabel}>{label}</Text>
              <Text style={styles.rowValue}>{value}</Text>
            </View>
          ))}
        </View>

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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 16, color: colors.textMuted, marginBottom: 12 },
  card: {
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowLabel: { fontSize: 15, color: colors.textMuted },
  rowValue: { flex: 1, textAlign: 'right', fontSize: 15, fontWeight: '600', color: colors.text },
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
