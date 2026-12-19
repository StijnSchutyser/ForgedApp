import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '../theme';

type Props<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Two or more side-by-side buttons where exactly one is active (e.g. kg/cm vs lb/ft). */
export default function SegmentedControl<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.container} accessibilityRole="tablist">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.value)}
            style={[styles.segment, active && styles.segmentActive]}
          >
            <Text style={[styles.text, active && styles.textActive]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radius,
    backgroundColor: colors.inputBackground,
  },
  segment: {
    flex: 1,
    height: 40,
    borderRadius: radius - 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: { backgroundColor: colors.primary },
  text: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
  textActive: { color: colors.onPrimary },
});
