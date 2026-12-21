import type { LucideIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon as iconTokens, touch } from '../design-system/theme';

type Props = {
  /** A Lucide icon component, e.g. Settings. */
  icon: LucideIcon;
  accessibilityLabel: string;
  onPress: () => void;
};

/** Grows the tap area around a 24pt icon to the 44pt minimum. */
const SLOP = (touch.ios - iconTokens.size) / 2;

/**
 * Icon button for the top bar. Placed in a native Stack header, iOS 26 draws the glass
 * capsule around it. Icon 24, text-primary, 1px line (TopBar guidelines).
 */
export default function HeaderIconButton({ icon, accessibilityLabel, onPress }: Props) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} hitSlop={SLOP}>
      <Icon icon={icon} color={colors.textPrimary} />
    </Pressable>
  );
}
