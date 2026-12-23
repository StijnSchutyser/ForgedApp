import { ActivityIndicator, Platform, Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, space, touch, typography } from '../design-system/theme';

/** Large button height from the Button spec: 50pt on iOS, 56dp on Android (Material 3 large). */
export const LARGE_HEIGHT = Platform.OS === 'ios' ? 50 : 56;

export type ButtonVariant = 'primary' | 'secondary' | 'plain' | 'destructive' | 'danger';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  /**
   * primary: the one amber action of a screen (max one per screen).
   * secondary: a second action. plain: a light text action. destructive: delete or stop.
   * danger: the filled delete button that confirms it, only in an ActionSheet.
   */
  variant?: ButtonVariant;
};

const ios = Platform.OS === 'ios';

/** Text colour per variant (Button guidelines in DESIGN.md). */
const textColor: Record<ButtonVariant, string> = {
  primary: colors.onBrand,
  secondary: colors.textPrimary,
  plain: colors.textPrimary,
  destructive: colors.danger,
  danger: colors.onStatus,
};

/**
 * The button from the Forged design system: the same rounded shape and label on iOS and Android.
 * Height and pressed state follow the platform (Android adds the system ripple).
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
        disabled && variant !== 'plain' && variant !== 'destructive' && styles.disabled,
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
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[3],
    overflow: 'hidden',
  },
  label: typography.headline,
  primary: { backgroundColor: colors.brandPrimary },
  // An outline, so the amber button next to it stays the only filled one.
  secondary: { borderWidth: 1, borderColor: colors.borderControl },
  plain: {},
  destructive: {},
  danger: { backgroundColor: colors.danger },
  disabled: { backgroundColor: colors.disabledFill, borderColor: colors.disabledFill },
});

/** Pressed state: amber gets darker on both platforms; Android adds the system ripple. */
const pressedStyle = StyleSheet.create({
  primary: { backgroundColor: colors.brandPressed },
  secondary: { backgroundColor: colors.surfaceRaised },
  plain: ios ? { opacity: 0.5 } : { backgroundColor: colors.surfaceRaised },
  destructive: ios ? { opacity: 0.5 } : { backgroundColor: colors.surfaceRaised },
  danger: ios ? { opacity: 0.8 } : {},
});
