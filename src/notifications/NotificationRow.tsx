import { Bell, CalendarDays, ChartLine, ClipboardList, Dumbbell, Flame, Sparkles, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import IconTile from '../components/IconTile';
import { colors, radius, space, typography } from '../design-system/theme';
import { shortAge, spokenAge } from './format';
import type { AppNotification, NotificationKind } from './types';

const ICONS: Record<NotificationKind, LucideIcon> = {
  welcome: Sparkles,
  plan: CalendarDays,
  workout: Dumbbell,
  reminder: Bell,
  streak: Flame,
  form: ClipboardList,
  report: ChartLine,
};

type Props = { notification: AppNotification; onPress: () => void };

/**
 * One notification: icon, title, text and age. Unread: amber tile, red dot and the
 * "Nieuw" section it sits in, so it is never told by colour alone.
 */
export default function NotificationRow({ notification, onPress }: Props) {
  const { kind, title, body, createdAt, read } = notification;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[read ? null : 'Ongelezen', title, body, spokenAge(createdAt)].filter(Boolean).join(', ')}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <IconTile icon={ICONS[kind]} tone={read ? 'neutral' : 'ember'} color={read ? colors.textSecondary : undefined} />
      <View style={styles.text}>
        <Text style={[styles.title, read && styles.titleRead]}>{title}</Text>
        {!!body && <Text style={styles.body}>{body}</Text>}
        <Text style={styles.age}>{shortAge(createdAt)}</Text>
      </View>
      {!read && <View style={styles.dot} />}
    </Pressable>
  );
}

/** Unread dot 8pt. */
const DOT = space[2];

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space[3], padding: space[4] },
  pressed: { backgroundColor: colors.surfaceRaised },
  text: { flex: 1, gap: space[1] },
  title: { ...typography.headline, color: colors.textPrimary },
  titleRead: { color: colors.textSecondary },
  body: { ...typography.body, color: colors.textSecondary },
  age: { ...typography.caption, color: colors.textMuted },
  dot: { marginTop: space[2], width: DOT, height: DOT, borderRadius: radius.pill, backgroundColor: colors.danger },
});
