import { router, useFocusEffect } from 'expo-router';
import { Bell, CloudOff, Plus, Users } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import Avatar from '../../../components/Avatar';
import EmptyState from '../../../components/EmptyState';
import GlassIconButton from '../../../components/GlassIconButton';
import { ListRow, ListSection } from '../../../components/List';
import ScreenScroll from '../../../components/ScreenScroll';
import SearchField from '../../../components/SearchField';
import StepMeter from '../../../components/StepMeter';
import Warning from '../../../components/Warning';
import { colors, layout, space, typography } from '../../../design-system/theme';
import { matches } from '../../../lib/text';
import { dayNumber } from '../../../lib/weeks';
import { useNotifications } from '../../../notifications/NotificationsProvider';
import { useClients } from '../../../pro/ClientsProvider';
import { signalsText } from '../../../pro/signals';
import type { Client } from '../../../pro/types';
import { displayName } from '../../../profile/format';
import { dayText } from '../../../workouts/format';
import { trainedDaysThisWeek } from '../../../workouts/stats';

const addClient = () => router.push('/scan-client');

/** After this many days without a workout a client asks for attention. */
const QUIET_DAYS = 7;

const plural = (days: number) => (days === 1 ? 'dag' : 'dagen');

/** This week, short and in full: "2 van 3", or only the days ("1 dag") without a goal. */
function week({ recent_workouts, weekly_goal }: Client) {
  const days = trainedDaysThisWeek(recent_workouts.map((started_at) => ({ started_at }))).filter(Boolean).length;
  const text = weekly_goal ? `${days} van ${weekly_goal}` : `${days} ${plural(days)}`;
  return { days, text, spoken: `deze week ${text}${weekly_goal ? ` ${plural(weekly_goal)}` : ''}` };
}

/** How many days ago the last workout was; null when there is none yet. */
const quietDays = ({ last_workout_at }: Client, now: Date) =>
  last_workout_at ? Math.max(0, dayNumber(now) - dayNumber(new Date(last_workout_at))) : null;

const nameOf = (client: Client) => displayName(client, 'Klant zonder naam');

/** Klanten tab: everyone the trainer is linked to, to search by name, and how their week is going. Who reported pain or wrote something is on top, then who hasn't trained for a week. */
export default function ClientsScreen() {
  const { clients, failed, refresh, news } = useClients();
  const { unreadCount } = useNotifications();
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');

  // Clients train and unlink while this screen is open, so load again on every visit.
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  if (!clients) {
    return failed ? (
      <EmptyState
        safeTop
        icon={CloudOff}
        title="Je klanten konden niet geladen worden"
        body="Controleer je internetverbinding en probeer het opnieuw."
        action={{ label: 'Opnieuw proberen', onPress: refresh }}
      />
    ) : (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.textPrimary} />
      </View>
    );
  }

  if (clients.length === 0) {
    return (
      <EmptyState
        safeTop
        icon={Users}
        title="Nog geen klanten"
        body="Scan de QR-code van je klant. Die staat in de app van je klant bij Profiel, onder Koppelen met je Personal Trainer."
        action={{ label: 'Klant toevoegen', onPress: addClient }}
      />
    );
  }

  async function pullToRefresh() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  const now = new Date();
  const found = clients.filter((client) => matches(nameOf(client), query));
  const days = new Map(found.map((client) => [client, quietDays(client, now)]));
  const newsOf = (client: Client) => news[client.client_id] ?? [];
  const isQuiet = (client: Client) => (days.get(client) ?? QUIET_DAYS) >= QUIET_DAYS;
  const needsAttention = (client: Client) => newsOf(client).length > 0 || isQuiet(client);
  const hasPain = (client: Client) => newsOf(client).some(({ kind }) => kind !== 'remark');
  const urgency = (client: Client) => (hasPain(client) ? 2 : newsOf(client).length ? 1 : 0);
  // Then the one who has been away longest; whoever never trained comes last.
  const attention = found
    .filter(needsAttention)
    .sort((a, b) => urgency(b) - urgency(a) || (days.get(b) ?? 0) - (days.get(a) ?? 0));
  const onTrack = found.filter((client) => !needsAttention(client));

  function row(client: Client) {
    const { days: trained, text, spoken } = week(client);
    const away = days.get(client);
    return (
      <ListRow
        key={client.client_id}
        label={nameOf(client)}
        oneLine="label"
        detail={
          newsOf(client).length > 0 ? (
            <Warning text={signalsText(newsOf(client))} />
          ) : isQuiet(client) ? (
            <Warning text={away ? `${away} dagen geen workout` : 'Nog geen workout'} />
          ) : (
            `Laatste workout ${dayText(new Date(client.last_workout_at!), now)}`
          )
        }
        value={text}
        meter={client.weekly_goal ? <StepMeter done={trained} total={client.weekly_goal} /> : undefined}
        spokenValue={spoken}
        leading={<Avatar uri={client.avatar_url} name={nameOf(client)} seed={client.client_id} size={40} />}
        accessibilityHint="Opent het profiel van je klant"
        onPress={() => router.push({ pathname: '/client/[id]', params: { id: client.client_id } })}
      />
    );
  }

  return (
    <ScreenScroll gap={layout.sectionGap} onRefresh={pullToRefresh} refreshing={refreshing}>
      <View style={styles.head}>
        <View style={styles.top}>
          <Text style={styles.title} accessibilityRole="header">
            Klanten
          </Text>
          <GlassIconButton
            icon={Bell}
            accessibilityLabel="Meldingen"
            badge={unreadCount > 0}
            onPress={() => router.push('/notifications')}
          />
          <GlassIconButton icon={Plus} accessibilityLabel="Klant toevoegen" onPress={addClient} />
        </View>
        <SearchField value={query} onChangeText={setQuery} placeholder="Zoek een klant" />
      </View>
      {found.length === 0 && <Text style={styles.nobody}>Geen klant gevonden. Probeer een andere naam.</Text>}
      {attention.length > 0 && (
        <ListSection title="Vraagt aandacht" large>
          {attention.map(row)}
        </ListSection>
      )}
      {onTrack.length > 0 && (
        <ListSection title="Op weg" large>
          {onTrack.map(row)}
        </ListSection>
      )}
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  head: { gap: space[4] },
  top: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  title: { ...typography.display, flex: 1, color: colors.textPrimary },
  nobody: { ...typography.body, color: colors.textSecondary, textAlign: 'center', paddingVertical: space[8] },
});
