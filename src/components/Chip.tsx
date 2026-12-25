import * as Haptics from 'expo-haptics';
import { Check, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, touch, typography } from '../design-system/theme';

const ios = Platform.OS === 'ios';

type Props = {
  label: string;
  /** For screen readers, when the label alone doesn't say enough. */
  accessibilityLabel?: string;
  /** Shown before the label while the chip isn't selected. */
  icon?: LucideIcon;
  /** Leave out for a chip that is an action, e.g. "Eigen tag". */
  selected?: boolean;
  /** True for a chip of which only one in the group can be chosen. */
  single?: boolean;
  onPress: () => void;
};

/** A small choice that can be switched on and off. Selected: amber edge plus a check, never colour alone. */
export default function Chip({ label, accessibilityLabel = label, icon: glyph, selected, single = false, onPress }: Props) {
  const shown = selected ? Check : glyph;
  return (
    <Pressable
      accessibilityRole={selected === undefined ? 'button' : single ? 'radio' : 'checkbox'}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={selected === undefined ? undefined : { checked: selected }}
      onPress={() => {
        if (ios) Haptics.selectionAsync();
        onPress();
      }}
      hitSlop={{ top: SLOP, bottom: SLOP }}
      android_ripple={{ color: colors.disabledFill }}
      style={({ pressed }) => [styles.chip, selected && styles.selected, ios && pressed && styles.pressed]}
    >
      {shown && <Icon icon={shown} size={icon.sizeSmall} color={colors.brandPrimary} />}
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

/** Chips next to each other, wrapping to new lines. */
/** `label` makes it a question with one answer, for screen readers. */
export function ChipGroup({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <View style={styles.group} accessibilityRole={label ? 'radiogroup' : undefined} accessibilityLabel={label}>
      {children}
    </View>
  );
}

const HEIGHT = space[8] + space[1];
const SLOP = ((ios ? touch.ios : touch.android) - HEIGHT) / 2;

const styles = StyleSheet.create({
  group: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space[2], rowGap: SLOP * 2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    minHeight: HEIGHT,
    paddingHorizontal: space[3],
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderControl,
    overflow: 'hidden',
  },
  selected: { borderColor: colors.brandPrimary, backgroundColor: colors.surfaceRaised },
  pressed: { backgroundColor: colors.surfaceRaised },
  label: { ...typography.label, color: colors.textPrimary },
});
