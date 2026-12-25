import { router, useLocalSearchParams } from 'expo-router';

import ClientMissing from '../../../pro/ClientMissing';
import { useClient } from '../../../pro/ClientsProvider';
import { useProfile } from '../../../profile/ProfileProvider';
import RecordsPage from '../../../workouts/RecordsPage';

/** All records of a client, over the workouts they share. */
export default function ClientRecordsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { client, failed, refresh } = useClient(id);
  const { profile } = useProfile();

  if (!client) return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;
  return (
    <RecordsPage
      workouts={client.workouts}
      // In the trainer's own units.
      units={profile?.unit_system ?? 'metric'}
      onOpen={(exerciseId) => router.push({ pathname: '/client/[id]/exercise/[exerciseId]', params: { id, exerciseId } })}
    />
  );
}
