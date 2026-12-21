import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, layout, radius, space, typography } from '../design-system/theme';

/** Placeholder content for a tab whose features are not built yet. */
export default function ComingSoon({ title, body }: { title: string; body: string }) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={styles.card}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.body}>{body}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surfaceCanvas },
  container: { padding: layout.screenMargin, gap: layout.cardGap },
  card: { borderRadius: radius.md, backgroundColor: colors.surfaceCard, padding: space[4], gap: space[2] },
  title: { ...typography.headline, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
});
