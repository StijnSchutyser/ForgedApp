import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import FloatingPanel from '../components/FloatingPanel';
import { GradientFill } from '../components/Glow';
import { colors, radius, space, typography } from '../design-system/theme';
import type { UnitSystem } from '../profile/types';
import { shortDate, volumeText } from './format';
import type { WeekVolume } from './stats';

/**
 * Top of the Voortgang tab: the volume of one week in large, and the last weeks as bars on a panel.
 * The last bar is this week. Tap a week to read its number.
 */
export default function VolumeHero({ weeks, units }: { weeks: WeekVolume[]; units: UnitSystem }) {
  const [selected, setSelected] = useState(weeks.length - 1);
  const highest = Math.max(...weeks.map((w) => w.kg), 1);
  const when = (i: number) => (i === weeks.length - 1 ? 'Deze week tot nu toe' : `Week van ${shortDate(weeks[i].monday)}`);

  return (
    <>
      <View style={styles.head}>
        <Text style={styles.heading} accessibilityRole="header">
          Volume per week
        </Text>
        <Text style={styles.value} maxFontSizeMultiplier={1.3}>
          {volumeText(weeks[selected].kg, units)}
        </Text>
        <Text style={styles.caption}>{when(selected)}</Text>
      </View>
      <FloatingPanel>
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
                  <View style={[styles.bar, { height: `${(week.kg / highest) * 100}%` }]}>
                    {i === selected && <GradientFill />}
                  </View>
                )}
              </View>
              {/* Every other week, so the dates never touch. */}
              <Text style={styles.label} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {(weeks.length - 1 - i) % 2 === 0 ? shortDate(week.monday) : ' '}
              </Text>
            </Pressable>
          ))}
        </View>
      </FloatingPanel>
    </>
  );
}

const HEIGHT = space[12] * 3;

const styles = StyleSheet.create({
  head: { gap: space[1], paddingTop: space[2] },
  heading: { ...typography.eyebrow, color: colors.textPrimary },
  caption: { ...typography.body, color: colors.textPrimary },
  value: { ...typography.metric, color: colors.textPrimary },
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
    borderTopLeftRadius: radius.xs * 2,
    borderTopRightRadius: radius.xs * 2,
    overflow: 'hidden',
    backgroundColor: colors.borderControl,
  },
  // Wider than its column: the neighbours have no label.
  label: { ...typography.caption, width: space[12] + space[3], textAlign: 'center', color: colors.textMuted },
});
