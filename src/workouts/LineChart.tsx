import { useId, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import { colors, gradients, space, typography } from '../design-system/theme';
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

type Dot = { x: number; y: number };

/** A smooth line through all points that never swings above or below them, so it shows no value that wasn't there. */
function smooth(dots: Dot[]) {
  const slopes = dots.slice(1).map((dot, i) => (dot.y - dots[i].y) / (dot.x - dots[i].x || 1));
  const tangent = (i: number) => {
    const [before, after] = [slopes[i - 1], slopes[i]];
    if (before === undefined || after === undefined) return before ?? after;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  };
  return dots.reduce((path, { x, y }, i) => {
    if (i === 0) return `M${x} ${y}`;
    const from = dots[i - 1];
    const third = (x - from.x) / 3;
    return `${path} C${from.x + third} ${from.y + tangent(i - 1) * third} ${x - third} ${y - tangent(i) * third} ${x} ${y}`;
  }, '');
}

/** One value over time, as a single thin line from pink to amber. The dates are spaced as they were in real life. */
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
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const line = smooth(points.map((p) => ({ x: x(p.at), y: y(p.value) })));

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label}>
      <View style={styles.plot} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <Svg width={width} height={HEIGHT}>
            <Defs>
              {/* In points of the drawing: a flat line has no height to stretch a gradient over. */}
              <LinearGradient id={`${id}line`} gradientUnits="userSpaceOnUse" x1={AXIS} y1={0} x2={right} y2={0}>
                {gradients.progress.map((color, i) => (
                  <Stop key={color} offset={i / (gradients.progress.length - 1)} stopColor={color} />
                ))}
              </LinearGradient>
              <LinearGradient id={`${id}area`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={bottom}>
                <Stop offset={0} stopColor={gradients.progress[1]} stopOpacity={0.16} />
                <Stop offset={1} stopColor={gradients.progress[1]} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            {ticks.map((tick) => (
              <Line key={tick} x1={AXIS} x2={width} y1={y(tick)} y2={y(tick)} stroke={colors.borderDivider} strokeWidth={1} />
            ))}
            <Path d={`${line} V${bottom} H${AXIS} Z`} fill={`url(#${id}area)`} />
            <Path d={line} fill="none" stroke={`url(#${id}line)`} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            <Circle cx={x(end.at)} cy={y(end.value)} r={DOT} fill={colors.brandPrimary} />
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
const DOT = 4;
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
