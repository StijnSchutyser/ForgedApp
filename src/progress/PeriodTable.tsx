import { StyleSheet, Text, View } from 'react-native';

import { colors, space, typography } from '../design-system/theme';
import type { UnitSystem } from '../profile/types';
import { shortVolumes } from '../workouts/format';
import { PERIOD_WEEKS, type Comparison } from './compare';
import { decimalText } from './text';

/** How much was trained, then and now. */
export default function PeriodTable({ comparison: { then, now }, units }: { comparison: Comparison; units: UnitSystem }) {
  const rows = [
    ['Workouts per week', decimalText(then.workouts / PERIOD_WEEKS), decimalText(now.workouts / PERIOD_WEEKS)],
  ];
  // Someone who only trains with body weight or on time has no volume to show.
  if (then.volume_kg || now.volume_kg) {
    const volumes = shortVolumes([then.volume_kg / PERIOD_WEEKS, now.volume_kg / PERIOD_WEEKS], units);
    rows.push(['Volume per week', ...volumes]);
  }
  return (
    <View style={styles.table}>
      <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={styles.label} />
        <Text style={[styles.head, styles.then]}>Toen</Text>
        <Text style={[styles.head, styles.now]}>Nu</Text>
      </View>
      {rows.map(([label, before, after]) => (
        <View key={label} style={styles.row} accessible accessibilityLabel={`${label}: toen ${before}, nu ${after}`}>
          <Text style={styles.label}>{label}</Text>
          <Text style={[styles.value, styles.then]} numberOfLines={1}>
            {before}
          </Text>
          <Text style={[styles.value, styles.now]} numberOfLines={1}>
            {after}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  table: { gap: space[3] },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: space[2] },
  label: { ...typography.body, flex: 10, color: colors.textPrimary },
  head: { ...typography.caption, flex: 5, textAlign: 'right' },
  value: { ...typography.body, flex: 5, textAlign: 'right', fontVariant: ['tabular-nums'] },
  then: { color: colors.textMuted },
  now: { color: colors.textPrimary, fontFamily: typography.headline.fontFamily },
});
