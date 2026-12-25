import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, space, touch, typography } from '../design-system/theme';

const PER_ROW = 5;

type Props = {
  /** The question, for screen readers. */
  label: string;
  max: number;
  value: number | null;
  /** null when the chosen number is tapped again. */
  onChange: (value: number | null) => void;
  /** What the lowest and highest number mean. */
  low: string;
  high: string;
};

/** A score from 1 to max. Five in a row, so every number stays easy to hit. */
export default function ScoreScale({ label, max, value, onChange, low, high }: Props) {
  const rows = Array.from({ length: Math.ceil(max / PER_ROW) }, (_, row) =>
    Array.from({ length: PER_ROW }, (_, i) => row * PER_ROW + i + 1).filter((score) => score <= max),
  );
  return (
    <View style={styles.scale} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {rows.map((scores) => (
        <View key={scores[0]} style={styles.row}>
          {scores.map((score) => {
            const selected = score === value;
            const meaning = score === 1 ? low : score === max ? high : null;
            return (
              <Pressable
                key={score}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`${score} van ${max}${meaning ? `, ${meaning}` : ''}`}
                onPress={() => {
                  if (Platform.OS === 'ios') Haptics.selectionAsync();
                  onChange(selected ? null : score);
                }}
                style={({ pressed }) => [styles.score, pressed && styles.pressed, selected && styles.selected]}
              >
                <Text style={[styles.text, selected && styles.textSelected]} maxFontSizeMultiplier={1.3}>
                  {score}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
      <View style={styles.meanings} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={styles.meaning}>1 = {low}</Text>
        <Text style={[styles.meaning, styles.high]}>
          {max} = {high}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scale: { gap: space[2] },
  row: { flexDirection: 'row', gap: space[2] },
  score: {
    flex: 1,
    height: Platform.OS === 'ios' ? touch.ios : touch.android,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.edge,
    backgroundColor: colors.surfaceCard,
  },
  pressed: { backgroundColor: colors.surfaceRaised },
  selected: { backgroundColor: colors.brandPrimary },
  text: { ...typography.headline, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  textSelected: { color: colors.onBrand },
  meanings: { flexDirection: 'row', justifyContent: 'space-between', gap: space[4] },
  meaning: { ...typography.caption, flexShrink: 1, color: colors.textMuted },
  high: { textAlign: 'right' },
});
