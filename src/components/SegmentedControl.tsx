import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, space, touch, typography } from '../design-system/theme';

type Props<T extends string> = {
  options: { value: T; label: string }[];
  /** undefined = nothing chosen yet. */
  value: T | undefined;
  onChange: (value: T) => void;
  /** Amber for the chosen option: for an answer in a form, where it must stand out from an unanswered question. */
  accent?: boolean;
};

/**
 * Two or more side-by-side options where exactly one is active (e.g. kg/cm vs lb/ft).
 * Looks like the iOS segmented control: a lighter "thumb" behind the chosen option.
 */
export default function SegmentedControl<T extends string>({ options, value, onChange, accent = false }: Props<T>) {
  return (
    <View style={styles.container} accessibilityRole="tablist">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (Platform.OS === 'ios' && !active) Haptics.selectionAsync();
              onChange(option.value);
            }}
            style={[styles.segment, active && styles.segmentActive, active && accent && styles.segmentAccent]}
          >
            <Text style={[styles.text, active && styles.textActive, active && accent && styles.textAccent]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: space[1] / 2,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
  },
  segment: {
    flex: 1,
    minHeight: Platform.OS === 'ios' ? touch.ios - space[1] : touch.android - space[1],
    borderRadius: radius.sm - space[1] / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: { backgroundColor: colors.borderDivider },
  segmentAccent: { backgroundColor: colors.brandPrimary },
  text: { ...typography.label, color: colors.textSecondary },
  textActive: { color: colors.textPrimary },
  textAccent: { color: colors.onBrand },
});
