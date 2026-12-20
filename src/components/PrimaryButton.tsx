import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, controlHeight } from '../theme';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

// Checked once: Liquid Glass needs iOS 26 or later. Elsewhere the button is a plain black pill.
const useGlass = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

/**
 * The main action of a screen (Volgende, Opslaan, ...): a black pill.
 * On iOS 26 it is tinted Liquid Glass that reacts to touch, like the main buttons in Apple's apps.
 */
export default function PrimaryButton({ label, onPress, disabled = false, loading = false }: Props) {
  const inactive = disabled || loading;

  const content = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [styles.pressable, !useGlass && pressed && styles.pressed]}
    >
      {loading ? (
        <ActivityIndicator color={colors.onPrimary} />
      ) : (
        <Text style={styles.text}>{label}</Text>
      )}
    </Pressable>
  );

  if (useGlass) {
    // Apple advises against lowering the opacity of glass, so "disabled" uses a grey tint instead.
    return (
      <GlassView
        style={styles.shape}
        glassEffectStyle="regular"
        tintColor={inactive && !loading ? colors.disabled : colors.primary}
        isInteractive={!inactive}
      >
        {content}
      </GlassView>
    );
  }

  return <View style={[styles.shape, styles.solid, inactive && styles.dimmed]}>{content}</View>;
}

const styles = StyleSheet.create({
  shape: { height: controlHeight, borderRadius: controlHeight / 2, overflow: 'hidden' },
  solid: { backgroundColor: colors.primary },
  dimmed: { opacity: 0.4 },
  pressable: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  pressed: { opacity: 0.7 },
  text: { color: colors.onPrimary, fontSize: 17, fontWeight: '600' },
});
