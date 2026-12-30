import { useLocalSearchParams } from 'expo-router';
import { CalendarX, CloudOff } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import EmptyState from '../../components/EmptyState';
import { colors } from '../../design-system/theme';
import AppointmentForm from '../../planning/AppointmentForm';
import { useAppointments } from '../../planning/AppointmentsProvider';
import { fetchAppointment } from '../../planning/appointmentsApi';
import { dayOf, minutesOf } from '../../planning/calendar';
import type { Appointment } from '../../planning/types';

/** An appointment, to change or delete it. */
export default function AppointmentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { find } = useAppointments();
  // As it was when this page opened: deleting it must not empty the page while it closes. undefined while loading.
  const [appointment, setAppointment] = useState<Appointment | null | undefined>(() => find(id));
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setAppointment(await fetchAppointment(id));
    } catch {
      setFailed(true);
    }
  }, [id]);

  // Not in the calendar: the web version loaded this page again.
  const missing = appointment === undefined;
  useEffect(() => {
    if (missing) load();
  }, [missing, load]);

  if (failed) {
    return (
      <EmptyState
        icon={CloudOff}
        title="De afspraak kon niet geladen worden"
        body="Controleer je internetverbinding en probeer het opnieuw."
        action={{ label: 'Opnieuw proberen', onPress: load }}
      />
    );
  }
  if (appointment === undefined) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.textPrimary} />
      </View>
    );
  }
  if (!appointment) {
    return <EmptyState icon={CalendarX} title="Afspraak niet gevonden" body="Deze afspraak is intussen verwijderd." />;
  }
  return <AppointmentForm appointment={appointment} day={dayOf(appointment)} start={minutesOf(appointment).start} />;
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
