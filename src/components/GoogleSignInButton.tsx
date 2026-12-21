import { ActivityIndicator, Image, Platform, Pressable, StyleSheet, Text } from 'react-native';

import { radius, space, typography } from '../design-system/theme';
import { LARGE_HEIGHT } from './PrimaryButton';

const ios = Platform.OS === 'ios';

/**
 * Google's own colours for the dark "Sign in with Google" button
 * (developers.google.com/identity/branding-guidelines). These are Google's brand, not Forged's,
 * so they live here instead of in the design system. Do not change them.
 */
const GOOGLE_DARK = {
  fill: '#131314',
  stroke: '#8E918F',
  text: '#E3E3E3',
};

/** Spacing from Google's spec: iOS 16 / 12 / 16, Android 12 / 10 / 12 (left, after logo, right). */
const PADDING = ios ? { left: 16, gap: 12, right: 16 } : { left: 12, gap: 10, right: 12 };

type Props = {
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

/**
 * "Doorgaan met Google", following Google's branding guidelines: dark theme, the official
 * multicolour G (from Google's asset bundle, on its own dark fill, not recoloured), and the same
 * height and shape as the Apple button so both sign-in options are equally prominent.
 * Font: Inter Medium 14/20 instead of Google Sans (a choice for consistency with the app).
 */
export default function GoogleSignInButton({ onPress, loading = false, disabled = false }: Props) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Doorgaan met Google"
      accessibilityState={{ disabled: inactive, busy: loading }}
      onPress={onPress}
      disabled={inactive}
      android_ripple={{ color: 'rgba(227,227,227,0.12)' }}
      style={({ pressed }) => [styles.button, ios && pressed && styles.pressed, disabled && styles.disabled]}
    >
      {loading ? (
        <ActivityIndicator color={GOOGLE_DARK.text} />
      ) : (
        <>
          <Image
            source={require('../../assets/brand/google-g.png')}
            style={styles.logo}
            accessible={false}
            accessibilityIgnoresInvertColors
          />
          <Text style={styles.label}>Doorgaan met Google</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: LARGE_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: PADDING.gap,
    paddingLeft: PADDING.left,
    paddingRight: PADDING.right,
    borderRadius: ios ? radius.md : radius.pill,
    borderWidth: 1,
    borderColor: GOOGLE_DARK.stroke,
    backgroundColor: GOOGLE_DARK.fill,
    overflow: 'hidden',
  },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.38 },
  // The cut-out is 24pt with the 20pt G centred in it, on Google's dark fill.
  logo: { width: space[6], height: space[6] },
  label: { ...typography.labelLg, color: GOOGLE_DARK.text },
});
