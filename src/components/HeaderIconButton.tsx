import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';

import { colors } from '../theme';

type Props = {
  icon: ComponentProps<typeof Ionicons>['name'];
  accessibilityLabel: string;
  onPress: () => void;
  size?: number;
};

/**
 * Icon button for the top bar (back, settings, ...). Placed in a native Stack header,
 * iOS draws the round button background around it, so all header buttons look alike.
 */
export default function HeaderIconButton({ icon, accessibilityLabel, onPress, size = 28 }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={12}
    >
      <Ionicons name={icon} size={size} color={colors.text} />
    </Pressable>
  );
}
