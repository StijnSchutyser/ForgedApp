import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { space, surfaces } from '../design-system/theme';

/** The main panel of a screen: frosted glass that holds the content and the one amber button. */
export default function FloatingPanel({ children }: { children: ReactNode }) {
  return <View style={styles.panel}>{children}</View>;
}

const styles = StyleSheet.create({
  panel: { ...surfaces.panel, padding: space[4] + space[1], gap: space[4] },
});
