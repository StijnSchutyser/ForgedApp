import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../../../auth/AuthProvider';
import { useProfile } from '../../../profile/ProfileProvider';
import { colors, radius } from '../../../theme';

/** Home tab. For now a wireframe with placeholders for the workout features. */
export default function HomeScreen() {
  const { session } = useAuth();
  const { profile } = useProfile();
  const firstName = profile?.first_name || session?.user.email?.split('@')[0] || 'sporter';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Hallo, {firstName}</Text>
      <Text style={styles.subtitle}>Klaar voor je volgende training?</Text>

      {['Workout van vandaag', 'Deze week', 'Recente activiteit'].map((label) => (
        <View key={label} style={styles.placeholder}>
          <Text style={styles.placeholderTitle}>{label}</Text>
          <Text style={styles.placeholderBody}>Komt hier binnenkort.</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  container: { padding: 20, gap: 16 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 16, color: colors.textMuted, marginTop: -8, marginBottom: 8 },
  placeholder: {
    height: 140,
    borderRadius: radius,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
    padding: 16,
    justifyContent: 'space-between',
  },
  placeholderTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  placeholderBody: { fontSize: 14, color: colors.textMuted },
});
