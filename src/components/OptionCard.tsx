import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '../theme';

type Props = {
  label: string;
  icon?: ComponentProps<typeof Ionicons>['name'];
  selected: boolean;
  onPress: () => void;
  /** "radio" = pick one (round marker), "checkbox" = pick several (square marker). */
  kind?: 'radio' | 'checkbox';
};

/** A tappable row used for single and multiple choice questions. */
export default function OptionCard({ label, icon, selected, onPress, kind = 'radio' }: Props) {
  return (
    <Pressable
      accessibilityRole={kind}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.card, selected && styles.cardSelected, pressed && styles.pressed]}
    >
      {icon && (
        <View style={[styles.iconCircle, selected && styles.iconCircleSelected]}>
          <Ionicons name={icon} size={20} color={selected ? colors.onPrimary : colors.text} />
        </View>
      )}
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.marker,
          kind === 'checkbox' && styles.markerSquare,
          selected && styles.markerSelected,
        ]}
      >
        {selected && <Ionicons name="checkmark" size={16} color={colors.onPrimary} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 64,
    paddingHorizontal: 16,
    borderRadius: radius,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  cardSelected: { borderColor: colors.text },
  pressed: { opacity: 0.7 },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.inputBackground,
  },
  iconCircleSelected: { backgroundColor: colors.primary },
  label: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.text },
  marker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerSquare: { borderRadius: 6 },
  markerSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
});
