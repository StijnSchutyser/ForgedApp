import { router, useFocusEffect } from 'expo-router';
import { CloudOff, Plus } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import Avatar from '../../../components/Avatar';
import Chip from '../../../components/Chip';
import EmptyState from '../../../components/EmptyState';
import GlassIconButton from '../../../components/GlassIconButton';
import { ListRow, ListSection } from '../../../components/List';
import ScreenScroll from '../../../components/ScreenScroll';
import SegmentedControl from '../../../components/SegmentedControl';
import { FieldMessage } from '../../../components/TextField';
import { personColor } from '../../../design-system/gradient';
import { colors, layout, space, surfaces, typography } from '../../../design-system/theme';
import { dayNumber, isoDay, mondayBefore, monthOf } from '../../../lib/weeks';
import { useRetry } from '../../../lib/saved';
import { useAppointments } from '../../../planning/AppointmentsProvider';
import { addMonths, dateOf, dayOf, timesText, weekText, whoOf } from '../../../planning/calendar';
import MonthDays from '../../../planning/MonthDays';
import PeriodBar from '../../../planning/PeriodBar';
import TimeGrid from '../../../planning/TimeGrid';
import type { Appointment } from '../../../planning/types';
import { useClients } from '../../../pro/ClientsProvider';
import { longDate, monthText } from '../../../workouts/format';

type Period = 'day' | 'week' | 'month';

const VIEWS: { value: Period; label: string }[] = [
  { value: 'day', label: 'Dag' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Maand' },
];

const ARROWS: Record<Period, { previous: string; next: string }> = {
  day: { previous: 'Vorige dag', next: 'Volgende dag' },
  week: { previous: 'Vorige week', next: 'Volgende week' },
  month: { previous: 'Vorige maand', next: 'Volgende maand' },
};

const open = ({ id }: Appointment) => router.push({ pathname: '/appointment/[id]', params: { id } });

const create = (day: number, minutes?: number) =>
  router.push({
    pathname: '/appointment/new',
    params: { day: isoDay(day), ...(minutes !== undefined && { minutes: String(minutes) }) },
  });

/** Planning tab: the trainer's appointments, per day, week or month. */
export default function PlanningScreen() {
  const { around, load } = useAppointments();
  const { clients, refresh: refreshClients } = useClients();
  const [view, setView] = useState<Period>('day');
  const [day, setDay] = useState(() => dayNumber(new Date()));
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Only changes with the month, so another day of it doesn't load everything again.
  const month = dayNumber(monthOf(day));
  const refresh = useCallback(async () => {
    try {
      await load(month);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [load, month]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );
  // For the names.
  useFocusEffect(
    useCallback(() => {
      refreshClients();
    }, [refreshClients]),
  );
  useRetry(failed, refresh);

  async function pullToRefresh() {
    setRefreshing(true);
    await Promise.all([refresh(), refreshClients()]);
    setRefreshing(false);
  }

  const appointments = around(day);
  const today = dayNumber(new Date());
  const monday = mondayBefore(day);

  if (!appointments && failed) {
    return (
      <EmptyState
        safeTop
        icon={CloudOff}
        title="Je planning kon niet geladen worden"
        body="Controleer je internetverbinding en probeer het opnieuw."
        action={{ label: 'Opnieuw proberen', onPress: refresh }}
      />
    );
  }

  const move = (by: number) => setDay(view === 'month' ? addMonths(day, by) : day + by * (view === 'week' ? 7 : 1));
  const title = view === 'day' ? longDate(dateOf(day)) : view === 'week' ? weekText(monday) : monthText(dateOf(day));
  const onDay = (appointments ?? []).filter((a) => dayOf(a) === day);

  function openDay(chosen: number) {
    setDay(chosen);
    setView('day');
  }

  return (
    <ScreenScroll onRefresh={pullToRefresh} refreshing={refreshing}>
      <View style={styles.top}>
        <Text style={styles.title} accessibilityRole="header">
          Planning
        </Text>
        {day !== today && <Chip label="Vandaag" accessibilityLabel="Ga naar vandaag" onPress={() => setDay(today)} />}
        <GlassIconButton icon={Plus} accessibilityLabel="Afspraak inplannen" onPress={() => create(day)} />
      </View>
      <SegmentedControl options={VIEWS} value={view} onChange={setView} />
      <PeriodBar title={title} {...ARROWS[view]} onMove={move} />

      {failed && <FieldMessage text="Vernieuwen is niet gelukt. Je ziet de vorige gegevens." />}
      {!appointments ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.textPrimary} />
        </View>
      ) : view === 'month' ? (
        <>
          <View style={styles.month}>
            <MonthDays
              month={monthOf(day)}
              selected={day}
              today={today}
              onSelect={setDay}
              dotsOf={(d) =>
                appointments
                  .filter((a) => dayOf(a) === d)
                  .map((a) => (a.client_id ? personColor(a.client_id) : colors.textMuted))
              }
            />
          </View>
          <ListSection title={longDate(dateOf(day))}>
            {onDay.length === 0 ? (
              <ListRow label="Geen afspraken" disabled />
            ) : (
              onDay.map((appointment) => {
                const { name, client } = whoOf(appointment, clients);
                return (
                  <ListRow
                    key={appointment.id}
                    label={name}
                    oneLine="label"
                    detail={appointment.note ?? undefined}
                    value={timesText(appointment)}
                    leading={
                      <Avatar uri={client?.avatar_url} name={name} seed={appointment.client_id ?? name} size={32} />
                    }
                    accessibilityHint="Opent de afspraak"
                    onPress={() => open(appointment)}
                  />
                );
              })
            )}
          </ListSection>
        </>
      ) : (
        <>
          {view === 'day' && onDay.length === 0 && (
            <Text style={styles.empty}>Geen afspraken. Tik op een uur om iets in te plannen.</Text>
          )}
          <TimeGrid
            days={view === 'day' ? [day] : Array.from({ length: 7 }, (_, i) => monday + i)}
            appointments={appointments}
            clients={clients}
            onOpen={open}
            onCreate={create}
            onOpenDay={openDay}
          />
        </>
      )}
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  title: { ...typography.display, flex: 1, color: colors.textPrimary },
  loading: { paddingVertical: space[12] },
  month: { ...surfaces.card, paddingVertical: space[4], paddingHorizontal: space[2], marginBottom: layout.sectionGap - layout.cardGap },
  empty: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
});
