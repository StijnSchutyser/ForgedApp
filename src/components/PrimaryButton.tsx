import { ActivityIndicator, Platform, Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, space, touch, typography } from '../design-system/theme';

/** Large button height from the Button spec: 50pt on iOS, 56dp on Android (Material 3 large). */
export const LARGE_HEIGHT = Platform.OS === 'ios' ? 50 : 56;

type Variant = 'primary' | 'secondary' | 'plain' | 'destructive';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  /**
   * primary: the one amber action of a screen (max one per screen).
   * secondary: a second action. plain: a light text action. destructive: delete or stop.
   */
  variant?: Variant;
};

const ios = Platform.OS === 'ios';

/** Text colour per variant (Button guidelines in DESIGN.md). */
const textColor: Record<Variant, string> = {
  primary: colors.onBrand,
  secondary: colors.brandPrimary,
  plain: colors.brandPrimary,
  destructive: colors.danger,
};

/**
 * The button from the Forged design system, in each platform's own shape:
 * iOS a rounded rectangle with a 17pt semibold label, Android a fully round pill (Material 3).
 */
export default function PrimaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
}: Props) {
  const inactive = disabled || loading;
  const color = disabled ? colors.disabledContent : textColor[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      onPress={onPress}
      disabled={inactive}
      android_ripple={{ color: colors.disabledFill }}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && pressedStyle[variant],
        disabled && (variant === 'plain' || (!ios && variant === 'destructive') ? null : styles.disabled),
      ]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <Text
          style={[styles.label, { color }]}
          numberOfLines={1}
          // Side-by-side buttons are narrow: shrink a long label a little instead of cutting it.
          adjustsFontSizeToFit
          minimumFontScale={0.85}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: LARGE_HEIGHT,
    minHeight: ios ? touch.ios : touch.android,
    borderRadius: ios ? radius.md : radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[3],
    overflow: 'hidden',
  },
  label: ios ? typography.headline : typography.labelLg,
  primary: { backgroundColor: colors.brandPrimary },
  // iOS: the "gray" button style. Android: an outlined button.
  secondary: ios
    ? { backgroundColor: colors.surfaceRaised }
    : { borderWidth: 1, borderColor: colors.borderControl },
  plain: {},
  // iOS: red text on a raised surface. Android: a text button in danger.
  destructive: ios ? { backgroundColor: colors.surfaceRaised } : {},
  disabled: { backgroundColor: colors.disabledFill, borderColor: colors.disabledFill },
});

/** Pressed state: amber gets darker on both platforms; Android adds the system ripple. */
const pressedStyle = StyleSheet.create({
  primary: { backgroundColor: colors.brandPressed },
  secondary: ios ? { opacity: 0.7 } : { backgroundColor: colors.surfaceRaised },
  plain: ios ? { opacity: 0.5 } : { backgroundColor: colors.surfaceRaised },
  destructive: ios ? { opacity: 0.7 } : { backgroundColor: colors.surfaceRaised },
});
