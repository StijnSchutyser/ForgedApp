import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon as iconTokens } from '../design-system/theme';
import { GradientFill } from './Glow';

type Props = {
  icon: LucideIcon;
  /** 40 (default: rows and cards), 56 (tab of a panel) or 72 (scenes). */
  size?: 40 | 56 | 72;
  /** ember = amber to copper, for the one thing that counts or is chosen. */
  tone?: 'neutral' | 'ember';
  color?: string;
};

const GLYPH = { 40: iconTokens.sizeInline, 56: iconTokens.size, 72: 32 };

/** Rounded square with an icon. Decorative: the text next to it says the same. */
export default function IconTile({ icon, size = 40, tone = 'neutral', color }: Props) {
  const ember = tone === 'ember';
  return (
    <View
      style={[styles.tile, { width: size, height: size, borderRadius: size * 0.3 }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {ember && <GradientFill />}
      {/* In its own view, so the icon is always drawn above the gradient. */}
      <View>
        <Icon icon={icon} size={GLYPH[size]} color={color ?? (ember ? colors.onBrand : colors.textPrimary)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.surfaceRaised,
  },
});
