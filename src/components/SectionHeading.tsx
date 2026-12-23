import { StyleSheet, Text } from 'react-native';

import { colors, typography } from '../design-system/theme';

/** Heading above a section of a screen. */
export default function SectionHeading({ children }: { children: string }) {
  return (
    <Text style={styles.heading} accessibilityRole="header">
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({ heading: { ...typography.title, color: colors.textPrimary } });
