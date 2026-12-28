import { StyleSheet, View } from 'react-native';

import { stepColor } from '../design-system/gradient';
import { colors, radius, space } from '../design-system/theme';

/** Steps as little bars, from pink to amber, e.g. the workouts of a week. Decorative: put the numbers next to it. */
export default function StepMeter({ done, total, large = false }: { done: number; total: number; large?: boolean }) {
  // More than the goal still counts as full.
  return (
    <View style={[styles.row, !large && styles.small]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.step, large && styles.large, i < done && { backgroundColor: stepColor(i, total) }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[1] },
  small: { alignSelf: 'flex-end', width: space[12], gap: space[1] / 2 },
  step: { flex: 1, height: space[1], borderRadius: radius.pill, backgroundColor: colors.ring },
  large: { height: space[2] },
});
