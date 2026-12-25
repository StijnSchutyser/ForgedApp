import { router, useLocalSearchParams } from 'expo-router';

import ClientMissing from '../../../pro/ClientMissing';
import { useClient } from '../../../pro/ClientsProvider';
import { useProfile } from '../../../profile/ProfileProvider';
import type { Against } from '../../../progress/compare';
import ComparisonPage from '../../../progress/ComparisonPage';

/** Toen en nu of a client, over the workouts they share. */
export default function ClientCompareScreen() {
  const { id, against } = useLocalSearchParams<{ id: string; against?: Against }>();
  const { client, failed, refresh } = useClient(id);
  const { profile } = useProfile();

  if (!client) return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;
  return (
    <ComparisonPage
      workouts={client.workouts}
      // In the trainer's own units.
      units={profile?.unit_system ?? 'metric'}
      initial={against}
      footer="Op basis van de workouts die je klant met je deelt."
      onOpen={(exerciseId) => router.push({ pathname: '/client/[id]/exercise/[exerciseId]', params: { id, exerciseId } })}
    />
  );
}
