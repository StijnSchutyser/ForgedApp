import { router } from 'expo-router';
import { CalendarDays } from 'lucide-react-native';

import IconTile from '../components/IconTile';
import { ListRow, ListSection } from '../components/List';
import { comingDayText } from '../planning/calendar';
import { useMyAppointments } from '../planning/MyAppointmentsProvider';
import { timeText } from '../workouts/format';

/** The next appointment with the user's trainer. Only there when something is planned. */
export default function AppointmentCard({ now }: { now: Date }) {
  const { appointments } = useMyAppointments();
  const coming = appointments?.filter((a) => Date.parse(a.ends_at) > now.getTime()) ?? [];
  if (coming.length === 0) return null;

  const [next] = coming;
  const start = new Date(next.starts_at);
  const day = comingDayText(start, now);
  const more = coming.length - 1;
  return (
    <ListSection title="Volgende afspraak">
      <ListRow
        label={`${day[0].toUpperCase()}${day.slice(1)} om ${timeText(start)}`}
        detail={`Met ${next.trainer_name ?? 'je Personal Trainer'}${more ? `, daarna nog ${more} gepland` : ''}`}
        leading={<IconTile icon={CalendarDays} tone="ember" />}
        accessibilityHint="Opent je planning"
        onPress={() => router.push('/my-planning')}
      />
    </ListSection>
  );
}
