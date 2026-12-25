import { router } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout } from '../../design-system/theme';
import ReportRows from '../../reports/ReportRows';
import { useReports } from '../../reports/ReportsProvider';
import { senderName } from '../../reports/types';

/** Every report the user got from their trainer. */
export default function ReportsScreen() {
  const { reports } = useReports();
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ReportRows
          reports={reports ?? []}
          label={(report) => `Rapport van ${senderName(report)}`}
          onOpen={(id) => router.push({ pathname: '/report/[id]', params: { id } })}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin },
});
