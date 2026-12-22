import { ChevronDown } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, touch, typography } from '../design-system/theme';

const ios = Platform.OS === 'ios';

type Props = {
  /** What is chosen now, e.g. "Alle spiergroepen", "Rug" or "3 groepen". */
  label: string;
  /** True when it narrows the list: amber edge, and the label says what is chosen. */
  active: boolean;
  onPress: () => void;
};

/** Opens a filter sheet above the exercise list. */
export default function FilterButton({ label, active, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Filter: ${label}`}
      onPress={onPress}
      android_ripple={{ color: colors.disabledFill }}
      style={({ pressed }) => [styles.button, active && styles.active, ios && pressed && styles.pressed]}
    >
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <Icon icon={ChevronDown} size={icon.sizeSmall} color={active ? colors.brandPrimary : colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[1],
    minHeight: ios ? touch.ios : touch.android,
    paddingHorizontal: space[3],
    borderRadius: ios ? radius.sm : radius.pill,
    borderWidth: 1,
    borderColor: ios ? colors.surfaceRaised : colors.borderControl,
    backgroundColor: ios ? colors.surfaceRaised : undefined,
    overflow: 'hidden',
  },
  active: { borderColor: colors.brandPrimary, backgroundColor: colors.surfaceRaised },
  pressed: { opacity: 0.7 },
  label: { ...typography.label, flexShrink: 1, color: colors.textPrimary },
});
