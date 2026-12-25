import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { colors, space, typography } from '../design-system/theme';
import type { UnitSystem } from '../profile/types';
import { durationText, shortVolumes } from './format';
import { setCount, volumeKg } from './stats';
import type { Workout } from './types';

/** From this text size on, three numbers no longer fit next to each other. */
const LARGE_TEXT = 1.3;

/** How long, how many sets and how much weight: next to each other, or below each other with large text. */
export default function WorkoutStats({ workout, units }: { workout: Workout; units: UnitSystem }) {
  const stacked = useWindowDimensions().fontScale > LARGE_TEXT;
  const volume = volumeKg(workout);
  const stats = [
    { label: 'Duur', value: durationText(workout.started_at, workout.finished_at) },
    { label: 'Sets', value: String(setCount(workout)) },
    ...(volume > 0 ? [{ label: 'Volume', value: shortVolumes([volume], units)[0] }] : []),
  ];
  return (
    <View style={!stacked && styles.row}>
      {stats.map(({ label, value }) => (
        <View
          key={label}
          style={stacked ? styles.line : styles.stat}
          accessible
          accessibilityLabel={`${label}: ${value}`}
        >
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // Each as wide as its own number, so "1 u 12 min" never gets cut; on a narrow phone the last one moves down.
  row: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space[4], rowGap: space[3] },
  stat: { flexGrow: 1, gap: space[1] },
  line: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: space[3],
    paddingVertical: space[1],
  },
  label: { ...typography.eyebrow, color: colors.textSecondary },
  value: { ...typography.title, fontVariant: ['tabular-nums'], color: colors.textPrimary },
});
