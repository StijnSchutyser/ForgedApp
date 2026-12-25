import { useLocalSearchParams } from 'expo-router';
import { CloudOff, FileX } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import EmptyState from '../../components/EmptyState';
import { colors } from '../../design-system/theme';
import { useProfile } from '../../profile/ProfileProvider';
import { useReports } from '../../reports/ReportsProvider';
import ReportView from '../../reports/ReportView';
import { senderName } from '../../reports/types';
import { longDate } from '../../workouts/format';

/** A report from the user's trainer. */
export default function ReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { reports, failed, refresh } = useReports();
  const { profile } = useProfile();
  const report = reports?.find((r) => r.id === id);

  if (report) {
    const from = senderName(report);
    return (
      <ReportView
        report={report}
        units={profile?.unit_system ?? 'metric'}
        eyebrow={`Van ${from} · ${longDate(new Date(report.created_at))}`}
        footer={`Op basis van de workouts die je met ${from} deelt.`}
      />
    );
  }
  if (reports) return <EmptyState icon={FileX} title="Rapport niet gevonden" body="Dit rapport is er niet meer." />;
  return failed ? (
    <EmptyState
      icon={CloudOff}
      title="Je rapport kon niet geladen worden"
      body="Controleer je internetverbinding en probeer het opnieuw."
      action={{ label: 'Opnieuw proberen', onPress: refresh }}
    />
  ) : (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.textPrimary} />
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCanvas },
});
