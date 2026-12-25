import { router, useLocalSearchParams } from 'expo-router';
import { Dumbbell } from 'lucide-react-native';

import EmptyState from '../../../components/EmptyState';
import ClientMissing from '../../../pro/ClientMissing';
import { useClient } from '../../../pro/ClientsProvider';
import { painOf } from '../../../progress/feel';
import WorkoutList from '../../../workouts/WorkoutList';

/** Every workout of a client, month by month. */
export default function ClientWorkoutsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { client, failed, refresh } = useClient(id);

  if (!client) return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;

  if (client.workouts.length === 0) {
    return (
      <EmptyState
        icon={Dumbbell}
        title="Nog geen workouts"
        body="Zodra je klant een workout logt, zie je hier de sets en gewichten."
      />
    );
  }

  return (
    <WorkoutList
      workouts={client.workouts}
      note={(workout) =>
        [painOf([workout]).length > 0 && 'Pijn gemeld', workout.review?.for_trainer && 'Opmerking voor jou']
          .filter(Boolean)
          .join(' · ')
      }
      onOpen={(workout) =>
        router.push({ pathname: '/client/[id]/workout/[workoutId]', params: { id, workoutId: workout.id } })
      }
    />
  );
}
