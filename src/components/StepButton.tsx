import * as Haptics from 'expo-haptics';
import { Minus, Plus } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, radius, space, touch } from '../design-system/theme';

const ios = Platform.OS === 'ios';

type Props = {
  /** + or −. */
  more: boolean;
  accessibilityLabel: string;
  /** The value now, for screen readers. */
  valueText: string;
  /** null when the value can't go further. */
  onPress: (() => void) | null;
};

/** The − or + next to a large field, to change a number with one thumb, without the keyboard. */
export default function StepButton({ more, accessibilityLabel, valueText, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: valueText }}
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={() => {
        if (ios) Haptics.selectionAsync();
        onPress?.();
      }}
      android_ripple={{ color: colors.disabledFill }}
      style={({ pressed }) => [styles.step, pressed && styles.pressed]}
    >
      <Icon icon={more ? Plus : Minus} color={onPress ? colors.textPrimary : colors.disabledContent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  step: {
    width: touch.android,
    // As high as the large field next to it.
    height: space[12] + space[2],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderControl,
    backgroundColor: colors.surfaceRaised,
    overflow: 'hidden',
  },
  pressed: { backgroundColor: colors.borderDivider },
});
