import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GradientFill } from '../components/Glow';
import SectionHeading from '../components/SectionHeading';
import { colors, radius, space, surfaces, typography } from '../design-system/theme';
import type { UnitSystem } from '../profile/types';
import { shortDate, volumeText } from './format';
import { volumePerWeek } from './stats';
import type { Workout } from './types';

const WEEKS = 8;

/**
 * The volume of the last weeks as bars; the last one is this week. Tap a week to read its number.
 * Nothing for someone who only trains with body weight or on time: they have no volume to show.
 */
export default function VolumeSection({ workouts, units }: { workouts: Workout[]; units: UnitSystem }) {
  const [selected, setSelected] = useState(WEEKS - 1);
  const weeks = volumePerWeek(workouts, WEEKS);
  const highest = Math.max(...weeks.map((w) => w.kg));
  if (highest === 0) return null;
  const when = (i: number) => (i === WEEKS - 1 ? 'Deze week tot nu toe' : `Week van ${shortDate(weeks[i].monday)}`);

  return (
    <View style={styles.section}>
      <SectionHeading>Volume per week</SectionHeading>
      <View style={styles.card}>
        <View style={styles.head}>
          <Text style={styles.value}>{volumeText(weeks[selected].kg, units)}</Text>
          <Text style={styles.caption}>{when(selected)}</Text>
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
                  <View style={[styles.bar, { height: `${(week.kg / highest) * 100}%` }]}>
                    {i === selected && <GradientFill />}
                  </View>
                )}
              </View>
              {/* Every other week, so the dates never touch. Day above month: that always fits a column. */}
              <Text style={styles.label} maxFontSizeMultiplier={1.2}>
                {(WEEKS - 1 - i) % 2 === 0 ? shortDate(week.monday).replace(' ', '\n') : ' '}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const HEIGHT = space[12] * 2;

const styles = StyleSheet.create({
  section: { gap: space[3] },
  card: { ...surfaces.card, padding: space[4], gap: space[4] },
  head: { gap: space[1] },
  value: { ...typography.title, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  caption: { ...typography.caption, color: colors.textMuted },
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
  label: { ...typography.caption, textAlign: 'center', color: colors.textMuted },
});
