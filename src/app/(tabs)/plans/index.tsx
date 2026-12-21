import { ClipboardList } from 'lucide-react-native';
import { Alert } from 'react-native';

import EmptyState from '../../../components/EmptyState';

/** Schema's tab. Empty until schedules can be made. */
export default function PlansScreen() {
  return (
    <EmptyState
      safeTop
      icon={ClipboardList}
      title="Nog geen schema's"
      body="Maak je eigen schema of kies er een om mee te starten. Je workouts verschijnen dan in je week."
      action={{
        label: 'Schema maken',
        onPress: () => Alert.alert('Binnenkort', "Schema's maken komt in een volgende versie van Forged."),
      }}
    />
  );
}
