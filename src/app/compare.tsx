import { router } from 'expo-router';
import { CloudOff } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import EmptyState from '../components/EmptyState';
import { colors } from '../design-system/theme';
import { useProfile } from '../profile/ProfileProvider';
import ComparisonPage from '../progress/ComparisonPage';
import { useWorkouts } from '../workouts/WorkoutsProvider';

/** Toen en nu for the user, over all their own workouts. */
export default function CompareScreen() {
  const { workouts, failed, refresh } = useWorkouts();
  const { profile } = useProfile();
  if (!workouts) {
    return failed ? (
      <EmptyState
        icon={CloudOff}
        title="Je voortgang kon niet geladen worden"
        body="Controleer je internetverbinding en probeer het opnieuw."
        action={{ label: 'Opnieuw proberen', onPress: refresh }}
      />
    ) : (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.textPrimary} />
      </View>
    );
  }
  return (
    <ComparisonPage
      workouts={workouts}
      units={profile?.unit_system ?? 'metric'}
      onOpen={(id) => router.push({ pathname: '/exercise/[id]', params: { id } })}
    />
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCanvas },
});
