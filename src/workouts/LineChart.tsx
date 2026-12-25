import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import { colors, space, typography } from '../design-system/theme';
import { shortDate } from './format';

type Props = {
  /** Oldest first, at least two. */
  points: { at: Date; value: number }[];
  /** What the line shows, for screen readers. */
  label: string;
};

/** Three to five round numbers around the values: 45, 50, 55, 60. */
function ticksFor(values: number[]) {
  const low = Math.min(...values);
  const high = Math.max(...values);
  const rough = Math.max((high - low) / 3, high * 0.04, 0.5);
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * size).find((n) => n >= rough)!;
  const first = Math.max(0, Math.floor(low / step) * step);
  const last = Math.max(Math.ceil(high / step) * step, first + step);
  return Array.from({ length: Math.round((last - first) / step) + 1 }, (_, i) => first + i * step);
}

/** One value over time, as a single amber line. The dates are spaced as they were in real life. */
export default function LineChart({ points, label }: Props) {
  const [width, setWidth] = useState(0);
  const ticks = ticksFor(points.map((p) => p.value));
  const [first, last] = [points[0].at.getTime(), points[points.length - 1].at.getTime()];
  const right = width - DOT - space[1];
  const x = (at: Date) => AXIS + ((at.getTime() - first) / (last - first || 1)) * (right - AXIS);
  const bottom = HEIGHT - LABEL / 2;
  const y = (value: number) =>
    bottom - ((value - ticks[0]) / (ticks[ticks.length - 1] - ticks[0])) * (bottom - LABEL / 2);
  const end = points[points.length - 1];

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label}>
      <View style={styles.plot} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <Svg width={width} height={HEIGHT}>
            {ticks.map((tick) => (
              <Line key={tick} x1={AXIS} x2={width} y1={y(tick)} y2={y(tick)} stroke={colors.borderDivider} strokeWidth={1} />
            ))}
            <Polyline
              points={points.map((p) => `${x(p.at)},${y(p.value)}`).join(' ')}
              fill="none"
              stroke={colors.brandPrimary}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <Circle cx={x(end.at)} cy={y(end.value)} r={DOT} fill={colors.brandPrimary} stroke={colors.surfaceCard} strokeWidth={2} />
          </Svg>
        )}
        {ticks.map((tick) => (
          <Text key={tick} style={[styles.tick, { top: y(tick) - LABEL / 2 }]} maxFontSizeMultiplier={1.2}>
            {String(Math.round(tick * 10) / 10).replace('.', ',')}
          </Text>
        ))}
      </View>
      <View style={styles.dates}>
        <Text style={styles.date}>{shortDate(points[0].at)}</Text>
        <Text style={styles.date}>{shortDate(end.at)}</Text>
      </View>
    </View>
  );
}

const HEIGHT = space[12] * 3 + space[4];
/** Room at the left for the numbers of the axis. */
const AXIS = space[8] + space[2];
const DOT = 5;
const LABEL = typography.caption.lineHeight;

const styles = StyleSheet.create({
  plot: { height: HEIGHT },
  tick: {
    ...typography.caption,
    fontVariant: ['tabular-nums'],
    position: 'absolute',
    left: 0,
    width: AXIS - space[2],
    textAlign: 'right',
    color: colors.textMuted,
  },
  dates: { flexDirection: 'row', justifyContent: 'space-between', paddingLeft: AXIS, paddingTop: space[1] },
  date: { ...typography.caption, color: colors.textMuted },
});
