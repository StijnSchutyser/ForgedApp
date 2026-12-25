import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { colors, layout, space, touch, typography } from '../design-system/theme';

type Props = {
  label: string;
  /** For screen readers, when the label alone doesn't say enough. */
  accessibilityLabel?: string;
  onPress: () => void;
  disabled?: boolean;
};

/** Text button at the right of the top bar: "Bewerken", "Afronden". Same place and look on both platforms. */
export default function HeaderTextButton({ label, accessibilityLabel = label, onPress, disabled = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      hitSlop={SLOP}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={[styles.label, disabled && styles.disabled]} maxFontSizeMultiplier={1.3} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const SLOP = (touch.android - typography.headline.lineHeight) / 2;

const styles = StyleSheet.create({
  // On iOS 26 the system draws a glass capsule around it, tight against the text. The top bar in a
  // browser keeps nothing off the edge of the screen by itself.
  button: {
    paddingHorizontal: Platform.OS === 'ios' ? space[2] : 0,
    marginRight: Platform.OS === 'web' ? layout.screenMargin : 0,
  },
  label: { ...typography.headline, color: colors.textPrimary },
  disabled: { color: colors.disabledContent },
  pressed: { opacity: 0.6 },
});
