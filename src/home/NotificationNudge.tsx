import { BellRing } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import { Icon } from '../design-system/Icon';
import { colors, radius, space, typography } from '../design-system/theme';
import { useNotifications } from '../notifications/NotificationsProvider';

/**
 * Offers notifications for the weekly goal. Not asked in the onboarding: it makes more sense after
 * the first workout. Goes away for good once answered.
 */
export default function NotificationNudge({ userId }: { userId: string }) {
  const { permission, setEnabled } = useNotifications();
  const key = `forged.notificationNudge.${userId}`;
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(key) === 'done');

  // Anything but undetermined means the system question was already answered.
  if (dismissed || permission !== 'undetermined') return null;

  function dismiss() {
    localStorage.setItem(key, 'done');
    setDismissed(true);
  }

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Icon icon={BellRing} color={colors.textPrimary} />
        <View style={styles.text}>
          <Text style={styles.title} accessibilityRole="header">
            Een duwtje als het krap wordt?
          </Text>
          <Text style={styles.body}>
            We sturen je hoogstens één melding per week als je je weekdoel dreigt te missen, en een korte weekstart op
            maandag.
          </Text>
        </View>
      </View>
      <View style={styles.buttons}>
        <View style={styles.button}>
          <PrimaryButton label="Niet nu" variant="plain" onPress={dismiss} />
        </View>
        <View style={styles.button}>
          <PrimaryButton label="Aanzetten" variant="secondary" onPress={() => setEnabled(true).then(dismiss)} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.md, backgroundColor: colors.surfaceCard, padding: space[4], gap: space[4] },
  row: { flexDirection: 'row', gap: space[3], alignItems: 'flex-start' },
  text: { flex: 1, gap: space[1] },
  title: { ...typography.headline, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
  buttons: { flexDirection: 'row', gap: space[3] },
  button: { flex: 1 },
});
