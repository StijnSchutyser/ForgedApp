import { Bell, CalendarDays, Dumbbell, Flame, Sparkles, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, typography } from '../design-system/theme';
import { shortAge, spokenAge } from './format';
import type { AppNotification, NotificationKind } from './types';

const ICONS: Record<NotificationKind, LucideIcon> = {
  welcome: Sparkles,
  plan: CalendarDays,
  workout: Dumbbell,
  reminder: Bell,
  streak: Flame,
};

type Props = { notification: AppNotification; onPress: () => void };

/**
 * One notification: icon, title, text and age. Unread: amber icon, red dot and the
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
      <View style={styles.iconCircle}>
        <Icon icon={ICONS[kind]} size={icon.sizeInline} color={read ? colors.textSecondary : colors.brandPrimary} />
      </View>
      <View style={styles.text}>
        <Text style={[styles.title, read && styles.titleRead]}>{title}</Text>
        {!!body && <Text style={styles.body}>{body}</Text>}
        <Text style={styles.age}>{shortAge(createdAt)}</Text>
      </View>
      {!read && <View style={styles.dot} />}
    </Pressable>
  );
}

/** Icon circle 36pt, unread dot 8pt. */
const CIRCLE = space[8] + space[1];
const DOT = space[2];

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[4] },
  pressed: { backgroundColor: colors.surfaceRaised },
  iconCircle: {
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  text: { flex: 1, gap: space[1] },
  title: { ...typography.headline, color: colors.textPrimary },
  titleRead: { color: colors.textSecondary },
  body: { ...typography.body, color: colors.textSecondary },
  age: { ...typography.caption, color: colors.textMuted },
  dot: { width: DOT, height: DOT, borderRadius: radius.pill, backgroundColor: colors.danger },
});
