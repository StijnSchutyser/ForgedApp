import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, space, typography } from '../design-system/theme';
import type { UnitSystem } from '../profile/types';
import { shortDate, volumeText } from './format';
import type { WeekVolume } from './stats';

/** Volume per week as bars, the last one is this week. Tap a week to read its number. */
export default function VolumeChart({ weeks, units }: { weeks: WeekVolume[]; units: UnitSystem }) {
  const [selected, setSelected] = useState(weeks.length - 1);
  const highest = Math.max(...weeks.map((w) => w.kg), 1);
  const when = (i: number) => (i === weeks.length - 1 ? 'Deze week' : `Week van ${shortDate(weeks[i].monday)}`);

  return (
    <View style={styles.card}>
      <View>
        <Text style={styles.caption}>{when(selected)}</Text>
        <Text style={styles.value}>{volumeText(weeks[selected].kg, units)}</Text>
      </View>
      <View style={styles.bars}>
        {weeks.map((week, i) => (
          <Pressable
            key={week.monday.getTime()}
            accessibilityRole="button"
            accessibilityLabel={`${when(i)}: ${volumeText(week.kg, units)}`}
            accessibilityState={{ selected: i === selected }}
            onPress={() => setSelected(i)}
            style={styles.column}
          >
            <View style={styles.track}>
              {week.kg > 0 && (
                <View
                  style={[
                    styles.bar,
                    { height: `${(week.kg / highest) * 100}%` },
                    i === selected && styles.barSelected,
                  ]}
                />
              )}
            </View>
            {/* Every other week, so the dates never touch. */}
            <Text style={styles.label} numberOfLines={1} maxFontSizeMultiplier={1.2}>
              {(weeks.length - 1 - i) % 2 === 0 ? shortDate(week.monday) : ' '}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const HEIGHT = space[12] * 3;

const styles = StyleSheet.create({
  card: { borderRadius: radius.md, backgroundColor: colors.surfaceCard, padding: space[4], gap: space[4] },
  caption: { ...typography.label, color: colors.textMuted },
  value: { ...typography.title, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  bars: { flexDirection: 'row' },
  column: { flex: 1, alignItems: 'center', gap: space[1] },
  track: {
    height: HEIGHT,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'flex-end',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderControl,
  },
  bar: {
    width: space[6],
    minHeight: space[1],
    borderTopLeftRadius: radius.xs,
    borderTopRightRadius: radius.xs,
    backgroundColor: colors.borderControl,
  },
  barSelected: { backgroundColor: colors.brandPrimary },
  // Wider than its column: the neighbours have no label.
  label: { ...typography.caption, width: space[12] + space[3], textAlign: 'center', color: colors.textMuted },
});
