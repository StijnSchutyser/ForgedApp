import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout } from '../../../design-system/theme';
import ClientMissing from '../../../pro/ClientMissing';
import { useClient } from '../../../pro/ClientsProvider';
import ReportRows from '../../../reports/ReportRows';

/** Every report the trainer sent to this client. */
export default function SentReportsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { client, failed, refresh } = useClient(id);
  if (!client) return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ReportRows
          reports={client.reports ?? []}
          onOpen={(reportId) => router.push({ pathname: '/client/[id]/report/[reportId]', params: { id, reportId } })}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin },
});
