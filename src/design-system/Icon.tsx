import type { LucideIcon } from 'lucide-react-native';

import { icon as iconTokens } from './theme';

type Props = {
  icon: LucideIcon;
  /** 24 (default: navigation, lists), 20 (in buttons and fields) or 16 (badges, checkbox check). */
  size?: number;
  color: string;
};

/** Every Lucide icon in the app goes through here, so the 1px line from DESIGN.md always applies. */
export function Icon({ icon: Glyph, size = iconTokens.size, color }: Props) {
  return (
    <Glyph
      size={size}
      color={color}
      strokeWidth={iconTokens.strokeWidth}
      absoluteStrokeWidth={iconTokens.absoluteStrokeWidth}
    />
  );
}
