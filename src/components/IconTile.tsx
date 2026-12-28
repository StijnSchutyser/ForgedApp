import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { linear } from '../design-system/gradient';
import { Icon } from '../design-system/Icon';
import { colors, gradients, icon as iconTokens } from '../design-system/theme';

type Props = {
  icon: LucideIcon;
  /** 40 (default: rows and cards), 56 (tab of a panel) or 72 (scenes). */
  size?: 40 | 56 | 72;
  /** ember = pink to amber, for the one thing that counts or is chosen. */
  tone?: 'neutral' | 'ember';
  color?: string;
};

const GLYPH = { 40: iconTokens.sizeInline, 56: iconTokens.size, 72: 32 };

/** Rounded square with an icon. Decorative: the text next to it says the same. */
export default function IconTile({ icon, size = 40, tone = 'neutral', color }: Props) {
  const ember = tone === 'ember';
  return (
    <View
      style={[styles.tile, { width: size, height: size, borderRadius: size * 0.3 }, ember && styles.ember]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Icon icon={icon} size={GLYPH[size]} color={color ?? (ember ? colors.onBrand : colors.textPrimary)} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  ember: { backgroundColor: 'transparent', backgroundImage: linear(gradients.tile) },
});
