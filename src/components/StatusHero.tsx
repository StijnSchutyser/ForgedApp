import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { colors, space, typography } from '../design-system/theme';
import IconTile from './IconTile';
import Scene from './Scene';

type Props = {
  icon: LucideIcon;
  title: string;
  body: string;
  hint?: string;
  /** Shows the icon on the ball of colour. Only for signing in and unlocking (DESIGN.md, rule 12). */
  glow?: boolean;
};

/** Picture, title and explanation for a screen with one message ("Check je mailbox", "Nog geen schema's"). */
export default function StatusHero({ icon, title, body, hint, glow = false }: Props) {
  return (
    <View style={[styles.container, !glow && styles.plain]}>
      {glow ? <Scene icon={icon} /> : <IconTile icon={icon} size={72} tone="ember" />}
      <View style={styles.text}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.body}>{body}</Text>
        {hint && <Text style={styles.hint}>{hint}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: 'stretch', gap: space[8] },
  plain: { alignItems: 'center', gap: space[6] },
  text: { alignItems: 'center', gap: space[3], paddingHorizontal: space[2] },
  title: { ...typography.display, color: colors.textPrimary, textAlign: 'center' },
  body: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  hint: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
});
