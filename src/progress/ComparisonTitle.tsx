import { StyleSheet, Text, View } from 'react-native';

import { colors, space, typography } from '../design-system/theme';
import type { Comparison } from './compare';
import { headline, subline } from './text';

/** "6 van 10 oefeningen sterker", large at the top of a screen. */
export default function ComparisonTitle({ comparison }: { comparison: Comparison }) {
  return (
    <View style={styles.titles}>
      <Text style={styles.title} accessibilityRole="header">
        {headline(comparison)}
      </Text>
      <Text style={styles.subtitle}>{subline(comparison)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  titles: { gap: space[2] },
  title: { ...typography.display, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary },
});
