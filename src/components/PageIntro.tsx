import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { colors, space, surfaces, typography } from '../design-system/theme';
import IconTile from './IconTile';

type Props = { icon: LucideIcon; title: string; body: string };

/** What a page is about, on a card at the top, like the pages in the settings of iOS. The top bar has no title then. */
export default function PageIntro({ icon, title, body }: Props) {
  return (
    <View style={styles.card}>
      <IconTile icon={icon} size={56} tone="ember" />
      <View style={styles.text}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.body}>{body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...surfaces.card, padding: space[4], gap: space[4] },
  text: { gap: space[1] },
  title: { ...typography.title, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
});
