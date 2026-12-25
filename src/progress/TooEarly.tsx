import { History } from 'lucide-react-native';

import EmptyState from '../components/EmptyState';
import { shortDate } from '../workouts/format';
import type { Workout } from '../workouts/types';
import { possibleFrom } from './compare';

/** In place of a comparison: there aren't two periods with workouts yet. */
export default function TooEarly({ workouts }: { workouts: Workout[] }) {
  const from = possibleFrom(workouts);
  return (
    <EmptyState
      icon={History}
      title="Nog te vroeg om te vergelijken"
      body={
        from
          ? `Vanaf ${shortDate(from)} zijn er genoeg weken om toen en nu naast elkaar te zetten.`
          : 'Hiervoor zijn workouts nodig in de laatste 4 weken, en in de periode ervoor.'
      }
    />
  );
}
