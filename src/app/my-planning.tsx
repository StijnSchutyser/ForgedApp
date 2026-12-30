import { useFocusEffect } from 'expo-router';
import { CalendarDays, CloudOff } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import { ListRow, ListSection } from '../components/List';
import { FieldMessage } from '../components/TextField';
import { colors, layout } from '../design-system/theme';
import { dayNumber } from '../lib/weeks';
import { comingDayText, timesText } from '../planning/calendar';
import { useMyAppointments } from '../planning/MyAppointmentsProvider';
import type { MyAppointment } from '../planning/types';

/** For a client: every appointment that is still to come, per day, and with whom. Opened from Home. */
export default function MyPlanningScreen() {
  const { appointments, failed, refresh } = useMyAppointments();
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  if (!appointments) {
    return failed ? (
      <EmptyState
        icon={CloudOff}
        title="Je planning kon niet geladen worden"
        body="Controleer je internetverbinding en probeer het opnieuw."
        action={{ label: 'Opnieuw proberen', onPress: refresh }}
      />
    ) : (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.textPrimary} />
      </View>
    );
  }
  if (appointments.length === 0) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="Geen afspraken gepland"
        body="Plant je Personal Trainer iets met je in, dan zie je het hier en op Home."
      />
    );
  }

  const days = new Map<number, MyAppointment[]>();
  for (const appointment of appointments) {
    const day = dayNumber(new Date(appointment.starts_at));
    days.set(day, [...(days.get(day) ?? []), appointment]);
  }

  async function pullToRefresh() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={pullToRefresh} tintColor={colors.textMuted} />}
      >
        {failed && <FieldMessage text="Vernieuwen is niet gelukt. Je ziet de vorige gegevens." />}
        {[...days].map(([day, list]) => (
          <ListSection key={day} title={comingDayText(new Date(list[0].starts_at))}>
            {list.map((appointment) => {
              const name = appointment.trainer_name ?? 'Je Personal Trainer';
              return (
                <ListRow
                  key={appointment.id}
                  label={timesText(appointment)}
                  detail={`Met ${appointment.trainer_name ?? 'je Personal Trainer'}`}
                  leading={
                    <Avatar uri={appointment.trainer_avatar_url} name={name} seed={appointment.trainer_id} size={40} />
                  }
                />
              );
            })}
          </ListSection>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
});
