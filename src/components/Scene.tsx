import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, radius } from '../design-system/theme';
import IconTile from './IconTile';
import Orb from './Orb';

/** The picture of a screen for signing in or unlocking (DESIGN.md, rule 12): an icon in front of the orb. */
export default function Scene({ icon }: { icon: LucideIcon }) {
  return (
    <View style={styles.frame} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Orb size={SIZE} />
      <View style={styles.plate}>
        <IconTile icon={icon} size={72} />
      </View>
    </View>
  );
}

const SIZE = 220;

const styles = StyleSheet.create({
  frame: { alignItems: 'center', justifyContent: 'center' },
  plate: { position: 'absolute', borderRadius: radius.lg, backgroundColor: colors.surfaceFloat },
});
