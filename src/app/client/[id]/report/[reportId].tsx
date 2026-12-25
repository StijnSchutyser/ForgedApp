import { useLocalSearchParams } from 'expo-router';
import { FileX } from 'lucide-react-native';

import EmptyState from '../../../../components/EmptyState';
import ClientMissing from '../../../../pro/ClientMissing';
import { useClient } from '../../../../pro/ClientsProvider';
import { useProfile } from '../../../../profile/ProfileProvider';
import ReportView from '../../../../reports/ReportView';
import { longDate } from '../../../../workouts/format';

/** A report the trainer sent, the way the client sees it. */
export default function SentReportScreen() {
  const { id, reportId } = useLocalSearchParams<{ id: string; reportId: string }>();
  const { client, fresh, failed, refresh } = useClient(id);
  const { profile } = useProfile();
  const report = client?.reports?.find((r) => r.id === reportId);

  if (!client || !report) {
    // Right after sending, the reports from before that are still here for a moment.
    if (client && fresh) {
      return <EmptyState icon={FileX} title="Rapport niet gevonden" body="Dit rapport is er niet meer." />;
    }
    return <ClientMissing loading={client !== null && !failed} failed={failed} onRetry={refresh} />;
  }
  const name = client.profile.first_name ?? 'je klant';
  return (
    <ReportView
      report={report}
      units={profile?.unit_system ?? 'metric'}
      eyebrow={`Naar ${name} · ${longDate(new Date(report.created_at))}`}
      footer={`Op basis van de workouts die ${name} met je deelt.`}
    />
  );
}
