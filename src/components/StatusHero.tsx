import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, radius, space, typography } from '../design-system/theme';

type Props = {
  icon: LucideIcon;
  title: string;
  body: string;
  hint?: string;
};

/** Centred icon, title and explanation for result screens ("Check je mailbox", "Link verlopen"). */
export default function StatusHero({ icon, title, body, hint }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.circle}>
        <Icon icon={icon} color={colors.brandPrimary} />
      </View>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.body}>{body}</Text>
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: space[3] },
  circle: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space[2],
  },
  title: { ...typography.title, color: colors.textPrimary, textAlign: 'center' },
  body: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  hint: { ...typography.caption, color: colors.textMuted, textAlign: 'center', marginTop: space[2] },
});
