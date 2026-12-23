import { router, useFocusEffect } from 'expo-router';
import { CloudOff, Users } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import Avatar from '../../../components/Avatar';
import EmptyState from '../../../components/EmptyState';
import { ListRow, ListSection } from '../../../components/List';
import PrimaryButton from '../../../components/PrimaryButton';
import ScreenScroll from '../../../components/ScreenScroll';
import SearchField from '../../../components/SearchField';
import { colors, layout, space, typography } from '../../../design-system/theme';
import { matches } from '../../../lib/text';
import { useClients } from '../../../pro/ClientsProvider';
import { CLIENT_GYM, type Client } from '../../../pro/types';
import { displayName } from '../../../profile/format';
import { trainedDaysThisWeek } from '../../../workouts/stats';

const addClient = () => router.push('/scan-client');

/** "2 van 3" days this week; without a goal only the days. */
function weekText({ recent_workouts, weekly_goal }: Client) {
  const days = trainedDaysThisWeek(recent_workouts.map((started_at) => ({ started_at }))).filter(Boolean).length;
  return weekly_goal ? `${days} van ${weekly_goal}` : String(days);
}

const nameOf = (client: Client) => displayName(client, 'Klant zonder naam');

/** Klanten tab: everyone the trainer is linked to, to search by name, and how their week is going. */
export default function ClientsScreen() {
  const { clients, failed, refresh } = useClients();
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
    <ScreenScroll gap={layout.sectionGap} onRefresh={pullToRefresh} refreshing={refreshing}>
      <Text style={styles.title} accessibilityRole="header">
        Klanten
      </Text>
      <PrimaryButton label="Klant toevoegen" onPress={addClient} />
      <SearchField value={query} onChangeText={setQuery} placeholder="Zoek een klant" />
      {found.length === 0 ? (
        <Text style={styles.nobody}>Geen klant gevonden. Probeer een andere naam.</Text>
      ) : (
        <ListSection title="Trainingsdagen deze week">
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
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCanvas },
  title: { ...typography.display, color: colors.textPrimary },
  nobody: { ...typography.body, color: colors.textSecondary, textAlign: 'center', paddingVertical: space[8] },
});
