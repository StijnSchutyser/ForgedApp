import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, space, touch, typography } from '../design-system/theme';
import { WEEKDAYS, weeksOf } from '../lib/weeks';
import { longDate } from '../workouts/format';
import { dateOf } from './calendar';

const ios = Platform.OS === 'ios';

type Props = {
  /** The first day of the month. */
  month: Date;
  selected: number;
  today: number;
  onSelect: (day: number) => void;
  /** One colour per appointment on a day; leave out for a calendar that only chooses a date. */
  dotsOf?: (day: number) => string[];
};

/** More than this doesn't fit under a day. */
const MAX_DOTS = 3;

/** The days of a month to choose one from, with a dot per appointment. */
export default function MonthDays({ month, selected, today, onSelect, dotsOf }: Props) {
  return (
    <View>
      <View style={styles.week} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {WEEKDAYS.map((name) => (
          <Text key={name} style={styles.weekday}>
            {name}
          </Text>
        ))}
      </View>
      {weeksOf(month).map((week, i) => (
        <View key={i} style={styles.week}>
          {week.map((day, j) => {
            if (day === null) return <View key={j} style={[styles.cell, dotsOf && styles.withDots]} />;
            const date = dateOf(day);
            const dots = dotsOf?.(day) ?? [];
            const chosen = day === selected;
            const count = dots.length === 1 ? '1 afspraak' : `${dots.length} afspraken`;
            return (
              <Pressable
                key={j}
                accessibilityRole="button"
                accessibilityLabel={[
                  `${longDate(date)} ${date.getFullYear()}`,
                  day === today && 'vandaag',
                  dotsOf && (dots.length ? count : 'geen afspraken'),
                ]
                  .filter(Boolean)
                  .join(', ')}
                accessibilityState={{ selected: chosen }}
                onPress={() => {
                  if (ios) Haptics.selectionAsync();
                  onSelect(day);
                }}
                style={[styles.cell, dotsOf && styles.withDots]}
              >
                <View style={[styles.day, day === today && styles.today, chosen && styles.chosen]}>
                  <Text style={[styles.dayText, chosen && styles.chosenText]} maxFontSizeMultiplier={1.5}>
                    {date.getDate()}
                  </Text>
                </View>
                {dotsOf && (
                  <View style={styles.dots}>
                    {dots.slice(0, MAX_DOTS).map((color, k) => (
                      <View key={k} style={[styles.dot, { backgroundColor: color }]} />
                    ))}
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const CELL = ios ? touch.ios : touch.android;
const CIRCLE = CELL - space[1];
const DOT = 6;

const styles = StyleSheet.create({
  week: { flexDirection: 'row' },
  weekday: { ...typography.label, flex: 1, textAlign: 'center', color: colors.textMuted, paddingBottom: space[1] },
  cell: { flex: 1, height: CELL, alignItems: 'center', justifyContent: 'center' },
  withDots: { height: CELL + space[2] },
  day: {
    width: CIRCLE - space[1],
    height: CIRCLE - space[1],
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  today: { borderColor: colors.borderControl },
  chosen: { backgroundColor: colors.brandPrimary, borderColor: colors.brandPrimary },
  dayText: { ...typography.body, color: colors.textPrimary, fontVariant: ['tabular-nums'] },
  chosenText: { color: colors.onBrand },
  dots: { flexDirection: 'row', gap: space[1] / 2, height: DOT, marginTop: space[1] / 2 },
  dot: { width: DOT, height: DOT, borderRadius: radius.pill },
});
