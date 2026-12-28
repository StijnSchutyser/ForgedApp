import { useEffect, useId, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import Orb from '../components/Orb';
import { colors, gradients } from '../design-system/theme';
import type { Rest } from '../workouts/types';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  rest: Rest;
  /** Seconds left; 0 turns the ring green. */
  seconds: number;
  size: number;
  /** With the ball of colour inside the ring; what stands on it is dark. */
  orb?: boolean;
  children?: ReactNode;
};

/** The ring that runs empty during a rest. Decorative: the time next to it says the same. */
export default function RestRing({ rest, seconds, size, orb = false, children }: Props) {
  const done = seconds === 0;
  const width = orb ? 5 : 4;
  const r = (size - width) / 2;
  const round = 2 * Math.PI * r;
  const center = size / 2;
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');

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
      {orb && <Orb size={size - GAP * 2} />}
      <Svg
        width={size}
        height={size}
        style={StyleSheet.absoluteFill}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Defs>
          {/* The ring is turned a quarter, so this runs from the top right to the bottom left. */}
          <LinearGradient id={id} x1="1" y1="1" x2="0" y2="0">
            {gradients.rest.map((color, i) => (
              <Stop key={color} offset={i / (gradients.rest.length - 1)} stopColor={color} />
            ))}
          </LinearGradient>
        </Defs>
        <Circle
          cx={center}
          cy={center}
          r={r}
          stroke={done ? colors.success : colors.ring}
          strokeWidth={width}
          fill="none"
        />
        {!done && (
          <AnimatedCircle
            cx={center}
            cy={center}
            r={r}
            stroke={`url(#${id})`}
            strokeWidth={width}
            strokeLinecap={Platform.OS === 'ios' ? 'round' : 'butt'}
            strokeDasharray={[round, round]}
            strokeDashoffset={reduced ? round * (1 - Math.min(1, (seconds * 1000) / total)) : offset}
            fill="none"
            // Starts at the top.
            transform={`rotate(-90 ${center} ${center})`}
          />
        )}
      </Svg>
      {orb ? <View style={styles.onOrb}>{children}</View> : children}
    </View>
  );
}

/** Between the edge of the ring and the ball. */
const GAP = 18;

const styles = StyleSheet.create({
  onOrb: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  ring: { alignItems: 'center', justifyContent: 'center' },
});
