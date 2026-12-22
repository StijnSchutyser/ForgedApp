import { ChevronRight } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge } from '../components/List';
import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, typography } from '../design-system/theme';
import type { Plan } from './types';

const ios = Platform.OS === 'ios';

/** One plan in the Schema's tab. Tap to open it. */
export default function PlanCard({ plan, onPress }: { plan: Plan; onPress: () => void }) {
  return (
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
      {ios && <Icon icon={ChevronRight} size={icon.sizeInline} color={colors.textMuted} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
  text: { flex: 1, gap: space[1] },
  name: { ...typography.headline, color: colors.textPrimary },
  description: { ...typography.body, color: colors.textSecondary },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2], marginTop: space[1] },
});
