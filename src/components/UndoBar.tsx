import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, space, touch, typography } from '../design-system/theme';

type Undo = { text: string; restore: () => void };

/** Long enough to read it, notice the mistake and reach the button. */
const SHOWN_MS = 8000;

/**
 * For something that is removed right away: offer() shows what is gone, with a button to put it back.
 * Place `bar` at the bottom of the screen, above its button.
 */
export function useUndo() {
  const [undo, setUndo] = useState<Undo | null>(null);

  useEffect(() => {
    if (!undo) return;
    // Android reads the bar itself (live region).
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(`${undo.text}. Zet terug staat onderaan.`);
    const timer = setTimeout(() => setUndo(null), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [undo]);

  const offer = useCallback((text: string, restore: () => void) => setUndo({ text, restore }), []);

  const bar = undo && (
    <View style={styles.bar} accessibilityLiveRegion="polite">
      <Text style={styles.text} numberOfLines={3}>
        {undo.text}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          undo.restore();
          setUndo(null);
        }}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.action}>Zet terug</Text>
      </Pressable>
    </View>
  );

  return { offer, bar };
}

const TARGET = Platform.OS === 'ios' ? touch.ios : touch.android;

const styles = StyleSheet.create({
  // Light on the dark screen, so it is seen without being in the way.
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[1],
    paddingLeft: space[4],
    paddingRight: space[2],
    borderRadius: radius.md,
    backgroundColor: colors.textPrimary,
  },
  text: { ...typography.body, flex: 1, color: colors.surfaceCanvas },
  button: { minHeight: TARGET, justifyContent: 'center', paddingHorizontal: space[2] },
  action: { ...typography.labelLg, color: colors.surfaceCanvas, textDecorationLine: 'underline' },
  pressed: { opacity: 0.6 },
});
