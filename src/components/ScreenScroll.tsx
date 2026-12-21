import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout } from '../design-system/theme';

/**
 * Scrolling content of a tab screen without a top bar: starts below the status bar, and on iOS
 * keeps room at the bottom for the floating tab bar.
 */
export default function ScreenScroll({ children, gap = layout.cardGap }: { children: ReactNode; gap?: number }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.safe}
        contentContainerStyle={[styles.container, { gap }]}
        contentInsetAdjustmentBehavior="automatic"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  container: { padding: layout.screenMargin },
});
