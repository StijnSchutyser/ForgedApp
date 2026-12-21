import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, space, typography } from '../design-system/theme';
import ScreenScroll from './ScreenScroll';

/** Placeholder content for a tab whose features are not built yet. */
export default function ComingSoon({ title, body }: { title: string; body: string }) {
  return (
    <ScreenScroll>
      <View style={styles.card}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.body}>{body}</Text>
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.md, backgroundColor: colors.surfaceCard, padding: space[4], gap: space[2] },
  title: { ...typography.headline, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
});
