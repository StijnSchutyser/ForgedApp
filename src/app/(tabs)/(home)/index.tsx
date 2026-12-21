import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../../../auth/AuthProvider';
import ScreenScroll from '../../../components/ScreenScroll';
import { useProfile } from '../../../profile/ProfileProvider';
import { colors, radius, space, typography } from '../../../design-system/theme';

/** Home tab. For now a wireframe with placeholders for the workout features. */
export default function HomeScreen() {
  const { session } = useAuth();
  const { profile } = useProfile();
  const firstName = profile?.first_name || session?.user.email?.split('@')[0] || 'sporter';

  return (
    <ScreenScroll>
      <View style={styles.intro}>
        <Text style={styles.title}>Hallo, {firstName}</Text>
        <Text style={styles.subtitle}>Klaar voor je volgende training?</Text>
      </View>

      {['Workout van vandaag', 'Deze week', 'Recente activiteit'].map((label) => (
        <View key={label} style={styles.placeholder}>
          <Text style={styles.placeholderTitle}>{label}</Text>
          <Text style={styles.placeholderBody}>Komt hier binnenkort.</Text>
        </View>
      ))}
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  intro: { gap: space[1], marginBottom: space[2] },
  title: { ...typography.title, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary },
  placeholder: {
    minHeight: 140,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceCard,
    padding: space[4],
    justifyContent: 'space-between',
  },
  placeholderTitle: { ...typography.headline, color: colors.textPrimary },
  placeholderBody: { ...typography.body, color: colors.textMuted },
});
