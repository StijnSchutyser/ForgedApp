import { router, useLocalSearchParams } from 'expo-router';
import { ChartLine } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import EmptyState from '../../../components/EmptyState';
import Scene from '../../../components/Scene';
import { colors, layout, space } from '../../../design-system/theme';
import ClientMissing from '../../../pro/ClientMissing';
import { useClient } from '../../../pro/ClientsProvider';
import { useProfile } from '../../../profile/ProfileProvider';
import RecordsSection from '../../../workouts/RecordsSection';
import { volumePerWeek } from '../../../workouts/stats';
import VolumeHero from '../../../workouts/VolumeHero';

const WEEKS = 8;

/** The progress of a client: the same volume and records as in their own Voortgang tab. */
export default function ClientProgressScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { client, failed, refresh } = useClient(id);
  const { profile } = useProfile();
  // In the trainer's own units.
  const units = profile?.unit_system ?? 'metric';

  if (!client) return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;

  if (client.workouts.length === 0) {
    return (
      <EmptyState
        icon={ChartLine}
        title="Nog geen voortgang"
        body="Zodra je klant een workout logt, zie je hier het volume en de records."
      />
    );
  }

  const weeks = volumePerWeek(client.workouts, WEEKS);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Someone who only trains with body weight or on time has no volume to show. */}
        {weeks.some((w) => w.kg > 0) && (
          <Scene>
            <View style={styles.volume}>
              <VolumeHero weeks={weeks} units={units} />
            </View>
          </Scene>
        )}
        <RecordsSection
          workouts={client.workouts}
          units={units}
          onOpen={(exerciseId) =>
            router.push({ pathname: '/client/[id]/exercise/[exerciseId]', params: { id, exerciseId } })
          }
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  volume: { alignSelf: 'stretch', gap: space[6], padding: space[4] },
});
