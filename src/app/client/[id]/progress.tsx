import { router, useLocalSearchParams } from 'expo-router';
import { ChartLine } from 'lucide-react-native';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import EmptyState from '../../../components/EmptyState';
import { colors, layout } from '../../../design-system/theme';
import ClientMissing from '../../../pro/ClientMissing';
import { useClient } from '../../../pro/ClientsProvider';
import { useProfile } from '../../../profile/ProfileProvider';
import StrongerSection from '../../../progress/StrongerSection';
import RecordsSection from '../../../workouts/RecordsSection';
import VolumeSection from '../../../workouts/VolumeSection';

/** The progress of a client: the same as in their own Voortgang tab. */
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
        body="Zodra je klant een workout logt, zie je hier wat sterker wordt, met records en volume."
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <StrongerSection
          workouts={client.workouts}
          onOpen={() => router.push({ pathname: '/client/[id]/compare', params: { id } })}
        />
        <RecordsSection
          workouts={client.workouts}
          units={units}
          onOpen={(exerciseId) =>
            router.push({ pathname: '/client/[id]/exercise/[exerciseId]', params: { id, exerciseId } })
          }
          onAll={() => router.push({ pathname: '/client/[id]/records', params: { id } })}
        />
        <VolumeSection workouts={client.workouts} units={units} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
});
