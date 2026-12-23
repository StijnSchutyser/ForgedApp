import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, space } from '../design-system/theme';
import Glow from './Glow';
import IconTile from './IconTile';

/**
 * A framed glow: the picture of a screen that has little else to show (empty, locked, done).
 * Give it an icon, or children for something of your own.
 */
export default function Scene({ icon, children }: { icon?: LucideIcon; children?: ReactNode }) {
  return (
    <View style={styles.frame} accessibilityElementsHidden={!!icon} importantForAccessibility={icon ? 'no-hide-descendants' : 'auto'}>
      <Glow tone="scene" bars={!!icon} />
      {icon && (
        <View style={styles.ring}>
          <View style={styles.plate}>
            <IconTile icon={icon} size={72} tone="ember" />
          </View>
        </View>
      )}
      {children}
    </View>
  );
}

const RING = 6;

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'stretch',
    minHeight: space[12] * 5,
    borderRadius: radius.frame,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: { padding: RING, borderRadius: radius.frame + RING, backgroundColor: colors.ring },
  plate: { padding: space[4], borderRadius: radius.frame, backgroundColor: colors.surfaceCard },
});
