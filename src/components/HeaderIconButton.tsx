import type { LucideIcon } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon as iconTokens, radius, space, touch } from '../design-system/theme';

type Props = {
  /** A Lucide icon component, e.g. Settings. */
  icon: LucideIcon;
  accessibilityLabel: string;
  onPress: () => void;
  /** Small red dot, for unread notifications. */
  badge?: boolean;
};

/** Grows the tap area around a 24pt icon to the 44pt minimum. */
const SLOP = (touch.ios - iconTokens.size) / 2;

/** Native top bars keep icons off the edge of the screen by themselves; the one in a browser doesn't. */
const style = Platform.OS === 'web' ? { marginRight: space[4] } : undefined;

/**
 * Icon button for the top bar. Placed in a native Stack header, iOS 26 draws the glass
 * capsule around it. Icon 24, text-primary, 2px line (TopBar guidelines).
 */
export default function HeaderIconButton({ icon, accessibilityLabel, onPress, badge = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={badge ? `${accessibilityLabel}, nieuwe meldingen` : accessibilityLabel}
      onPress={onPress}
      hitSlop={SLOP}
      style={style}
    >
      <Icon icon={icon} color={colors.textPrimary} />
      {/* The label above also says it, so it is never colour alone. */}
      {badge && <View style={styles.badge} />}
    </Pressable>
  );
}

const BADGE = 10;

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: BADGE,
    height: BADGE,
    borderRadius: radius.pill,
    backgroundColor: colors.danger,
    borderWidth: 2,
    borderColor: colors.surfaceCanvas,
  },
});
