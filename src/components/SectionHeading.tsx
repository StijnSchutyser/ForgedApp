import { StyleSheet, Text } from 'react-native';

import { colors, typography } from '../design-system/theme';

/**
 * Heading of a main group on a screen; ListSection uses it too with `large`. A short list of facts or
 * settings gets the small label of ListSection instead.
 */
export default function SectionHeading({ children }: { children: string }) {
  return (
    <Text style={styles.heading} accessibilityRole="header">
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({ heading: { ...typography.title, color: colors.textPrimary } });
