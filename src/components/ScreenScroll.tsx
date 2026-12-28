import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTabBarRoom } from '../design-system/tabBar';
import { colors, layout } from '../design-system/theme';

type Props = {
  children: ReactNode;
  gap?: number;
  /** Pull down to refresh: shows the system spinner while refreshing is true. */
  onRefresh?: () => void;
  refreshing?: boolean;
};

/**
 * Scrolling content of a tab screen without a top bar. Starts below the status bar, and keeps room at the
 * bottom for the floating tab bar.
 */
export default function ScreenScroll({ children, gap = layout.cardGap, onRefresh, refreshing = false }: Props) {
  const room = useTabBarRoom();
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.safe}
        contentContainerStyle={[styles.container, { gap, paddingBottom: layout.screenMargin + room }]}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.textMuted} /> : undefined
        }
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: layout.screenMargin },
});
