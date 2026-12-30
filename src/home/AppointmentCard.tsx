import { router } from 'expo-router';
import { CalendarDays } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import Avatar from '../components/Avatar';
import IconTile from '../components/IconTile';
import { ListRow, ListSection } from '../components/List';
import { colors, space, typography } from '../design-system/theme';
import { comingDayText } from '../planning/calendar';
import { useMyAppointments } from '../planning/MyAppointmentsProvider';
import type { MyAppointment } from '../planning/types';
import { timeText } from '../workouts/format';

/** The next appointment with the user's trainer. Only there when something is planned. */
export default function AppointmentCard({ now }: { now: Date }) {
  const { appointments } = useMyAppointments();
  const coming = appointments?.filter((a) => Date.parse(a.ends_at) > now.getTime()) ?? [];
  if (coming.length === 0) return null;

  const [next] = coming;
  const start = new Date(next.starts_at);
  const day = comingDayText(start, now);
  return (
    <ListSection title="Volgende afspraak">
      <ListRow
        label={`${day[0].toUpperCase()}${day.slice(1)} om ${timeText(start)}`}
        detail={<Trainer text={next.trainer_name ?? 'Je Personal Trainer'} appointment={next} />}
        leading={<IconTile icon={CalendarDays} tone="ember" />}
        accessibilityHint="Opent je planning"
        onPress={() => router.push('/my-planning')}
      />
    </ListSection>
  );
}

/** Small photo and name on one line. `text` is what the row says to screen readers. */
function Trainer({ text, appointment }: { text: string; appointment: MyAppointment }) {
  return (
    <View style={styles.trainer}>
      <Avatar uri={appointment.trainer_avatar_url} name={text} seed={appointment.trainer_id} size={PHOTO} />
      <Text style={styles.name} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const PHOTO = 20;

const styles = StyleSheet.create({
  trainer: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingTop: space[1] },
  name: { ...typography.caption, flexShrink: 1, color: colors.textMuted },
});
