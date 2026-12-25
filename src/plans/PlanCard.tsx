import { Play } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge } from '../components/List';
import { Icon } from '../design-system/Icon';
import { colors, radius, space, surfaces, touch, typography } from '../design-system/theme';
import { exercisesText, type Plan } from './types';

const ios = Platform.OS === 'ios';

type Props = {
  plan: Plan;
  /** The workout of this plan is going on. */
  running?: boolean;
  onPress: () => void;
  onStart: () => void;
};

/** One plan in the Schema's tab. Tap to open it, or start its workout (or go on with it) with the play button. */
export default function PlanCard({ plan, running = false, onPress, onStart }: Props) {
  const eyebrow = [
    running ? 'Nu bezig' : plan.trainer_id && 'Van je Personal Trainer',
    // The number stays on one line with its word.
    plan.exercises.length > 0 && exercisesText(plan).replace(' ', '\u00a0'),
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <View style={styles.wrapper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[plan.name, eyebrow, plan.description, plan.tags.join(', ')].filter(Boolean).join('. ')}
        accessibilityHint="Opent het schema"
        onPress={onPress}
        android_ripple={{ color: colors.disabledFill }}
        style={({ pressed }) => [styles.card, ios && pressed && styles.pressed]}
      >
        <View style={styles.text}>
          {eyebrow !== '' && <Text style={styles.eyebrow}>{eyebrow}</Text>}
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
        accessibilityLabel={running ? `Verder gaan met ${plan.name}` : `${plan.name} starten`}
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
    padding: space[4] + space[1],
    paddingRight: START + space[4] * 2,
    ...surfaces.card,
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
  eyebrow: { ...typography.eyebrow, color: colors.textMuted },
  name: { ...typography.title, color: colors.textPrimary },
  description: { ...typography.body, color: colors.textSecondary },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2], marginTop: space[2] },
});
