import { ChartLine } from 'lucide-react-native';
import { Alert } from 'react-native';

import EmptyState from '../../../components/EmptyState';

/** Voortgang tab. Empty until workouts can be logged. */
export default function ProgressScreen() {
  return (
    <EmptyState
      safeTop
      icon={ChartLine}
      title="Nog geen voortgang"
      body="Log je eerste workout, dan zie je hier je gewichten, volume en records groeien."
      action={{
        label: 'Eerste workout loggen',
        onPress: () => Alert.alert('Binnenkort', 'Een workout loggen komt in een volgende versie van Forged.'),
      }}
    />
  );
}
