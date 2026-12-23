import { useState, type ReactNode } from 'react';
import { Animated, Platform, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, radius, space } from '../design-system/theme';
import Glow, { CanvasFade } from './Glow';

type Props = {
  children: ReactNode;
  /** The top of the screen, on the glow: a title or number, then a FloatingPanel. */
  hero?: ReactNode;
  gap?: number;
  /** Pull down to refresh: shows the system spinner while refreshing is true. */
  onRefresh?: () => void;
  refreshing?: boolean;
};

/**
 * Scrolling content of a tab screen without a top bar. Starts below the status bar (with a hero,
 * the glow runs on behind it), and on iOS keeps room at the bottom for the floating tab bar.
 */
export default function ScreenScroll({ children, hero, gap = layout.cardGap, onRefresh, refreshing = false }: Props) {
  const { top } = useSafeAreaInsets();
  const [scrollY] = useState(() => new Animated.Value(0));

  const refreshControl = onRefresh ? (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={hero ? colors.textPrimary : colors.textMuted}
      progressViewOffset={hero ? top : 0}
    />
  ) : undefined;

  if (!hero) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          style={styles.safe}
          contentContainerStyle={[styles.container, { gap }]}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          refreshControl={refreshControl}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // iOS moves the content below the status bar by itself (the inset is outside the content), so
  // there the glow starts above the content. Android has no such inset: there it is padding.
  const inset = Platform.OS === 'ios' ? 0 : top;
  const start = inset - top;

  return (
    <View style={styles.safe}>
      <Animated.ScrollView
        style={styles.safe}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={refreshControl}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
      >
        <View style={[styles.hero, { paddingTop: inset + space[4] }]}>
          <View style={[styles.glow, { top: start }]}>
            <Glow tone="hero" />
          </View>
          {hero}
        </View>
        <View style={[styles.container, { gap }]}>{children}</View>
      </Animated.ScrollView>
      {/* Keeps the clock readable once content scrolls behind it. */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.fade,
          {
            height: top + space[2],
            opacity: scrollY.interpolate({
              inputRange: [start + space[2], start + space[12]],
              outputRange: [0, 1],
              extrapolate: 'clamp',
            }),
          },
        ]}
      >
        <CanvasFade />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  container: { padding: layout.screenMargin },
  hero: { paddingHorizontal: layout.screenMargin, paddingBottom: space[6], gap: space[6] },
  glow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderBottomLeftRadius: radius.frame,
    borderBottomRightRadius: radius.frame,
    overflow: 'hidden',
  },
  fade: { position: 'absolute', top: 0, left: 0, right: 0 },
});
