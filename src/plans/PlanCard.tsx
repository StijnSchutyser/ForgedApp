import { Play } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge } from '../components/List';
import { Icon } from '../design-system/Icon';
import { colors, radius, space, touch, typography } from '../design-system/theme';
import type { Plan } from './types';

const ios = Platform.OS === 'ios';

type Props = { plan: Plan; onPress: () => void; onStart: () => void };

/** One plan in the Schema's tab. Tap to open it, or start a workout with the play button. */
export default function PlanCard({ plan, onPress, onStart }: Props) {
  return (
    <View style={styles.wrapper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[plan.name, plan.description, plan.tags.join(', ')].filter(Boolean).join('. ')}
        accessibilityHint="Opent het schema"
        onPress={onPress}
        android_ripple={{ color: colors.disabledFill }}
        style={({ pressed }) => [styles.card, ios && pressed && styles.pressed]}
      >
        <View style={styles.text}>
          <Text style={styles.name}>{plan.name}</Text>
          {plan.description && (
            <Text style={styles.description} numberOfLines={2}>
              {plan.description}
            </Text>
          )}
          {plan.tags.length > 0 && (
            <View style={styles.tags}>
              {plan.tags.map((tag) => (
                <Badge key={tag} label={tag} />
              ))}
            </View>
          )}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${plan.name} starten`}
        onPress={onStart}
        android_ripple={{ color: colors.disabledFill, borderless: true }}
        style={({ pressed }) => [styles.start, ios && pressed && styles.startPressed]}
      >
        <Icon icon={Play} color={colors.brandPrimary} />
      </Pressable>
    </View>
  );
}

const START = ios ? touch.ios : touch.android;

const styles = StyleSheet.create({
  wrapper: { justifyContent: 'center' },
  card: {
    padding: space[4],
    paddingRight: START + space[4] * 2,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceCard,
    overflow: 'hidden',
  },
  pressed: { backgroundColor: colors.surfaceRaised },
  // Next to the card's own tap area, not inside it, so screen readers find both.
  start: {
    position: 'absolute',
    right: space[4],
    width: START,
    height: START,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  startPressed: { opacity: 0.7 },
  text: { gap: space[1] },
  name: { ...typography.headline, color: colors.textPrimary },
  description: { ...typography.body, color: colors.textSecondary },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2], marginTop: space[1] },
});
