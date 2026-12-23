import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, radius, space, surfaces } from '../design-system/theme';
import IconTile from './IconTile';

type Props = {
  children: ReactNode;
  /** Shown in a tab that grows out of the top of the panel. Without it the panel gets a clear ring. */
  icon?: LucideIcon;
  style?: StyleProp<ViewStyle>;
};

/** The dark panel that floats on a Glow. It holds the content and the one amber button. */
export default function FloatingPanel({ children, icon, style }: Props) {
  if (icon) {
    return (
      <View>
        <View style={styles.tab}>
          <View style={styles.tabTile}>
            <IconTile icon={icon} size={56} tone="ember" />
          </View>
          <Svg width={NECK_WIDTH} height={NECK_HEIGHT} style={styles.neck}>
            <Path d={NECK} fill={colors.surfaceCard} />
          </Svg>
        </View>
        <View style={[styles.panel, style]}>{children}</View>
      </View>
    );
  }
  return (
    <View style={styles.ring}>
      <View style={[styles.panel, style]}>{children}</View>
    </View>
  );
}

const RING = 6;
const TAB_RING = space[1];
const TAB = 56 + TAB_RING * 2;
/** How far the neck reaches up into the tab, so it takes over the tab's rounded corners. */
const NECK_OVERLAP = space[2];
const NECK_HEIGHT = NECK_OVERLAP + space[3];
const FLARE = space[4];
const NECK_WIDTH = TAB + FLARE * 2;
/** From the corners of the tab, in to a slim waist, and out into the top edge of the panel. */
const NECK = [
  `M${FLARE + 4} 0`,
  `C${FLARE + 10} 8 ${FLARE + 20} 7 ${FLARE + 20} 12`,
  `C${FLARE + 20} 18 ${FLARE + 8} ${NECK_HEIGHT} 0 ${NECK_HEIGHT}`,
  `H${NECK_WIDTH}`,
  `C${NECK_WIDTH - FLARE - 8} ${NECK_HEIGHT} ${NECK_WIDTH - FLARE - 20} 18 ${NECK_WIDTH - FLARE - 20} 12`,
  `C${NECK_WIDTH - FLARE - 20} 7 ${NECK_WIDTH - FLARE - 10} 8 ${NECK_WIDTH - FLARE - 4} 0`,
  'Z',
].join(' ');

const styles = StyleSheet.create({
  panel: { ...surfaces.panel, padding: space[4] + space[1], gap: space[4] },
  ring: { padding: RING, borderRadius: radius.xl + RING, backgroundColor: colors.ring },
  tab: { alignItems: 'center' },
  tabTile: { padding: TAB_RING, borderRadius: TAB * 0.32, backgroundColor: colors.surfaceCard },
  // Overlaps the panel by a point, so no seam shows.
  neck: { marginTop: -NECK_OVERLAP, marginBottom: -1 },
});
