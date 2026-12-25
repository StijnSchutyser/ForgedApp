import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, layout, radius, space, typography } from '../design-system/theme';
import FloatingPanel from './FloatingPanel';
import Glow from './Glow';

type Props = {
  /** Small line above the title. */
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** What stands on the panel; without it there is no panel. */
  children?: ReactNode;
};

/**
 * The glow at the top of a page with a top bar, for reports (DESIGN.md, rule 12). It starts in the colour of that bar, so the two run
 * into each other. Put it first in a ScrollView without padding.
 */
export default function PageHero({ eyebrow, title, subtitle, children }: Props) {
  return (
    <View style={styles.hero}>
      <View style={styles.glow}>
        <Glow tone="hero" />
      </View>
      <View style={styles.titles}>
        {eyebrow && <Text style={styles.eyebrow}>{eyebrow}</Text>}
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {children && <FloatingPanel>{children}</FloatingPanel>}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: layout.screenMargin, paddingTop: space[2], paddingBottom: space[6], gap: space[6] },
  glow: {
    ...StyleSheet.absoluteFill,
    borderBottomLeftRadius: radius.frame,
    borderBottomRightRadius: radius.frame,
    overflow: 'hidden',
  },
  titles: { gap: space[2] },
  eyebrow: { ...typography.eyebrow, color: colors.textPrimary },
  title: { ...typography.display, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textPrimary },
});
