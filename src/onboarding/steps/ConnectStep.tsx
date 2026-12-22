import { Bike, HeartPulse, type LucideIcon } from 'lucide-react-native';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../../design-system/Icon';
import { colors, icon, radius, space, typography } from '../../design-system/theme';
import ConnectIllustration from '../ConnectIllustration';
import StepHeader from '../StepHeader';

/**
 * Neutral icons on purpose: Apple only allows its Health icon for Apple Developer Program members,
 * and Strava's logos may only show a connection that works. Add the official ones with the real links.
 */
const SERVICES: { name: string; body: string; icon: LucideIcon }[] = [
  {
    name: Platform.OS === 'android' ? 'Health Connect' : 'Apple Health',
    body: 'Je gewicht, hartslag, slaap en verbrande calorieën.',
    icon: HeartPulse,
  },
  { name: 'Strava', body: 'Je loopjes, ritten en andere activiteiten.', icon: Bike },
];

/** Optional last step: connect other apps. The connections themselves are not built yet. */
export default function ConnectStep() {
  return (
    <View style={styles.container}>
      <ConnectIllustration />
      <StepHeader
        title="Breng je gegevens samen"
        subtitle="Koppel je andere apps, dan zie je al je trainingen en metingen in Forged. Dit kan ook later."
      />
      <View style={styles.services}>
        {SERVICES.map((service) => (
          <Pressable
            key={service.name}
            accessibilityRole="button"
            accessibilityLabel={`${service.name} koppelen`}
            accessibilityHint={service.body}
            onPress={() => Alert.alert('Binnenkort', `${service.name} koppelen komt in een volgende versie van Forged.`)}
            android_ripple={{ color: colors.disabledFill }}
            style={({ pressed }) => [styles.card, pressed && Platform.OS === 'ios' && styles.pressed]}
          >
            <View style={styles.iconCircle}>
              <Icon icon={service.icon} size={icon.sizeInline} color={colors.textPrimary} />
            </View>
            <View style={styles.text}>
              <Text style={styles.name}>{service.name}</Text>
              <Text style={styles.body}>{service.body}</Text>
            </View>
            <Text style={styles.action}>Koppelen</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/** Same icon circle as OptionCard. */
const CIRCLE = space[8] + space[2];

const styles = StyleSheet.create({
  container: { gap: space[6] },
  services: { gap: space[3] },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.md,
    backgroundColor: colors.surfaceCard,
    overflow: 'hidden',
  },
  pressed: { backgroundColor: colors.surfaceRaised },
  iconCircle: {
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  text: { flex: 1, gap: space[1] },
  name: { ...typography.headline, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
  action: { ...typography.labelLg, color: colors.brandPrimary },
});
