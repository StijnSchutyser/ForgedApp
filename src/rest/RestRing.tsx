import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

import { colors } from '../design-system/theme';
import type { Rest } from '../workouts/types';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  rest: Rest;
  /** Seconds left; 0 turns the ring green. */
  seconds: number;
  size: number;
  /** Little lines inside the ring, like on a stopwatch. */
  ticks?: boolean;
  children?: ReactNode;
};

const TICKS = 60;

/** The ring that runs empty during a rest. Decorative: the time next to it says the same. */
export default function RestRing({ rest, seconds, size, ticks = false, children }: Props) {
  const done = seconds === 0;
  const width = ticks ? (Platform.OS === 'ios' ? 8 : 6) : 4;
  const r = (size - width) / 2;
  const round = 2 * Math.PI * r;
  const center = size / 2;

  const { endsAt, total } = rest;
  const [offset] = useState(() => new Animated.Value(0));
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced, () => {});
  }, []);

  // One movement until the end. With "reduce motion" the ring steps along with the seconds instead.
  useEffect(() => {
    if (reduced) return;
    const left = Math.max(0, endsAt - Date.now());
    offset.setValue(round * (1 - left / total));
    const run = Animated.timing(offset, {
      toValue: round,
      duration: left,
      easing: Easing.linear,
      useNativeDriver: false,
    });
    run.start();
    return () => run.stop();
  }, [endsAt, total, round, offset, reduced]);

  return (
    <View style={[styles.ring, { width: size, height: size }]}>
      <Svg
        width={size}
        height={size}
        style={StyleSheet.absoluteFill}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Circle
          cx={center}
          cy={center}
          r={r}
          stroke={done ? colors.success : colors.surfaceRaised}
          strokeWidth={width}
          fill="none"
        />
        {!done && (
          <AnimatedCircle
            cx={center}
            cy={center}
            r={r}
            stroke={colors.brandPrimary}
            strokeWidth={width}
            strokeLinecap={Platform.OS === 'ios' ? 'round' : 'butt'}
            strokeDasharray={[round, round]}
            strokeDashoffset={reduced ? round * (1 - Math.min(1, (seconds * 1000) / total)) : offset}
            fill="none"
            // Starts at the top.
            transform={`rotate(-90 ${center} ${center})`}
          />
        )}
        {ticks &&
          Array.from({ length: TICKS }, (_, i) => {
            const long = i % 5 === 0;
            const outer = r - width * 1.5;
            return (
              <Line
                key={i}
                x1={center}
                x2={center}
                y1={center - outer}
                y2={center - outer + (long ? 10 : 6)}
                stroke={long ? colors.borderControl : colors.borderDivider}
                strokeWidth={long ? 2 : 1}
                transform={`rotate(${(i * 360) / TICKS} ${center} ${center})`}
              />
            );
          })}
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { alignItems: 'center', justifyContent: 'center' },
});
