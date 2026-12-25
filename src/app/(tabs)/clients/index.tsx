import { router, Stack, useFocusEffect } from 'expo-router';
import { Bell, CloudOff, Plus, Users } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import Avatar from '../../../components/Avatar';
import EmptyState from '../../../components/EmptyState';
import HeaderIconButton from '../../../components/HeaderIconButton';
import { ListRow, ListSection } from '../../../components/List';
import SearchField from '../../../components/SearchField';
import { colors, layout, space, typography } from '../../../design-system/theme';
import { matches } from '../../../lib/text';
import { useNotifications } from '../../../notifications/NotificationsProvider';
import { useClients } from '../../../pro/ClientsProvider';
import { CLIENT_GYM, type Client } from '../../../pro/types';
import { displayName } from '../../../profile/format';
import { trainedDaysThisWeek } from '../../../workouts/stats';

const addClient = () => router.push('/scan-client');

/** "2 van 3 dagen" this week, as on Home; without a goal only the days. */
function weekText({ recent_workouts, weekly_goal }: Client) {
  const days = trainedDaysThisWeek(recent_workouts.map((started_at) => ({ started_at }))).filter(Boolean).length;
  return `${weekly_goal ? `${days} van ${weekly_goal}` : days} ${(weekly_goal ?? days) === 1 ? 'dag' : 'dagen'}`;
}

const nameOf = (client: Client) => displayName(client, 'Klant zonder naam');

/** Klanten tab: everyone the trainer is linked to, to search by name, and how their week is going. */
export default function ClientsScreen() {
  const { clients, failed, refresh } = useClients();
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
        icon={Users}
        title="Nog geen klanten"
        body="Scan de QR-code van je klant. Die staat in de app van je klant bij Profiel, onder Koppelen met je trainer."
        action={{ label: 'Klant toevoegen', onPress: addClient }}
      />
    );
  }

  async function pullToRefresh() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  const found = clients.filter((client) => matches(nameOf(client), query));

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={pullToRefresh} tintColor={colors.textMuted} />}
    >
      {/* Not on the empty screen: its own button does the same. */}
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={styles.buttons}>
              <HeaderIconButton
                icon={Bell}
                accessibilityLabel="Meldingen"
                badge={unreadCount > 0}
                onPress={() => router.push('/notifications')}
              />
              <HeaderIconButton icon={Plus} accessibilityLabel="Klant toevoegen" onPress={addClient} />
            </View>
          ),
        }}
      />
      <Text style={styles.title} accessibilityRole="header">
        Klanten
      </Text>
      <SearchField value={query} onChangeText={setQuery} placeholder="Zoek een klant" />
      {found.length === 0 ? (
        <Text style={styles.nobody}>Geen klant gevonden. Probeer een andere naam.</Text>
      ) : (
        <ListSection>
          {found.map((client) => (
            <ListRow
              key={client.client_id}
              label={nameOf(client)}
              detail={CLIENT_GYM}
              value={weekText(client)}
              leading={<Avatar uri={client.avatar_url} name={nameOf(client)} size={40} />}
              accessibilityHint="Opent het profiel van je klant"
              onPress={() => router.push({ pathname: '/client/[id]', params: { id: client.client_id } })}
            />
          ))}
        </ListSection>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surfaceCanvas },
  container: { padding: layout.screenMargin, gap: layout.sectionGap },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCanvas },
  buttons: { flexDirection: 'row', gap: space[6] },
  title: { ...typography.display, color: colors.textPrimary },
  nobody: { ...typography.body, color: colors.textSecondary, textAlign: 'center', paddingVertical: space[8] },
});
