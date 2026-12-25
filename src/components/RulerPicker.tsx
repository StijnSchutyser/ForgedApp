import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

import { colors, typography } from '../design-system/theme';

const TICK_WIDTH = 12;

type Props = {
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  /** Draw a long tick with a label every N ticks. */
  majorEvery: number;
  formatLabel?: (value: number) => string;
  /** Read out by VoiceOver/TalkBack, e.g. "172 centimeter". */
  accessibilityValueText: string;
  accessibilityLabel: string;
  disabled?: boolean;
};

/** Horizontal ruler you swipe to pick a number; the value under the centre line is selected. */
export default function RulerPicker({
  min,
  max,
  step,
  value,
  onChange,
  majorEvery,
  formatLabel = String,
  accessibilityValueText,
  accessibilityLabel,
  disabled = false,
}: Props) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  const tickCount = Math.round((max - min) / step) + 1;
  const indexOf = (v: number) => Math.min(tickCount - 1, Math.max(0, Math.round((v - min) / step)));
  const valueAt = (index: number) => Math.round((min + index * step) * 10) / 10;
  const lastIndex = useRef(indexOf(value));

  // Jump to the start value once the ruler knows how wide it is.
  const index = indexOf(value);
  useEffect(() => {
    if (width > 0) scrollRef.current?.scrollTo({ x: lastIndex.current * TICK_WIDTH, animated: false });
  }, [width]);

  // Follow a value that was typed. Scrolling changes lastIndex itself, so then there is nothing to do.
  useEffect(() => {
    if (index === lastIndex.current) return;
    lastIndex.current = index;
    scrollRef.current?.scrollTo({ x: index * TICK_WIDTH, animated: false });
  }, [index]);

  function onScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = indexOf(min + (e.nativeEvent.contentOffset.x / TICK_WIDTH) * step);
    if (next !== lastIndex.current) {
      lastIndex.current = next;
      Haptics.selectionAsync();
      onChange(valueAt(next));
    }
  }

  function adjust(delta: number) {
    const next = Math.min(tickCount - 1, Math.max(0, lastIndex.current + delta));
    lastIndex.current = next;
    scrollRef.current?.scrollTo({ x: next * TICK_WIDTH, animated: true });
    onChange(valueAt(next));
  }

  const sidePadding = Math.max(0, width / 2 - TICK_WIDTH / 2);

  return (
    <View
      style={[styles.container, disabled && styles.disabled]}
      pointerEvents={disabled ? 'none' : 'auto'}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: accessibilityValueText }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => adjust(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
    >
      {width > 0 && (
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={TICK_WIDTH}
          decelerationRate="fast"
          scrollEventThrottle={16}
          onScroll={onScroll}
          contentContainerStyle={{ paddingHorizontal: sidePadding }}
        >
          {Array.from({ length: tickCount }, (_, i) => {
            const major = i % majorEvery === 0;
            return (
              <View key={i} style={styles.tickSlot}>
                <View style={[styles.tick, major ? styles.tickMajor : styles.tickMinor]} />
                {major && (
                  <Text style={styles.label} numberOfLines={1}>
                    {formatLabel(valueAt(i))}
                  </Text>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}
      <View pointerEvents="none" style={styles.centerLine} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { height: 72, justifyContent: 'center' },
  disabled: { opacity: 0.38 },
  tickSlot: { width: TICK_WIDTH, height: 72, alignItems: 'center' },
  tick: { width: 1.5, backgroundColor: colors.borderControl },
  tickMajor: { height: 32, backgroundColor: colors.textSecondary },
  tickMinor: { height: 16, marginTop: 8 },
  label: {
    position: 'absolute',
    top: 40,
    width: 60,
    // A browser makes text of one line no wider than its parent.
    maxWidth: 60,
    textAlign: 'center',
    ...typography.caption,
    fontVariant: ['tabular-nums'],
    color: colors.textMuted,
  },
  centerLine: {
    position: 'absolute',
    top: -6,
    left: '50%',
    marginLeft: -1.5,
    width: 3,
    height: 46,
    borderRadius: 2,
    backgroundColor: colors.brandPrimary,
  },
});
