import type { LucideIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { colors } from '../theme';

type Props = {
  /** A Lucide icon component, e.g. ChevronLeft or Settings. */
  icon: LucideIcon;
  accessibilityLabel: string;
  onPress: () => void;
  size?: number;
};

/**
 * Icon button for the top bar (back, settings, ...). Placed in a native Stack header,
 * iOS draws the round button background around it, so all header buttons look alike.
 */
export default function HeaderIconButton({ icon: Icon, accessibilityLabel, onPress, size = 28 }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={12}
    >
      <Icon size={size} color={colors.text} />
    </Pressable>
  );
}
