import { router } from 'expo-router';
import { ChartLine, CloudOff } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import EmptyState from '../../../components/EmptyState';
import { ListRow, ListSection } from '../../../components/List';
import ScreenScroll from '../../../components/ScreenScroll';
import { colors, layout, space, typography } from '../../../design-system/theme';
import { useProfile } from '../../../profile/ProfileProvider';
import { dateText, setsText, setText } from '../../../workouts/format';
import { personalRecords, setCount, volumePerWeek } from '../../../workouts/stats';
import { useStartWorkout } from '../../../workouts/useStartWorkout';
import VolumeChart from '../../../workouts/VolumeChart';
import { useWorkouts } from '../../../workouts/WorkoutsProvider';

const WEEKS = 8;
const RECENT = 10;

/** Voortgang tab: volume per week, the best set of every exercise and the latest workouts. */
export default function ProgressScreen() {
  const { workouts, failed, refresh } = useWorkouts();
  const { profile } = useProfile();
  const startWorkout = useStartWorkout();
  const [refreshing, setRefreshing] = useState(false);
  const units = profile?.unit_system ?? 'metric';

  if (!workouts) {
    return failed ? (
      <EmptyState
        safeTop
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

  if (workouts.length === 0) {
    return (
      <EmptyState
        safeTop
        icon={ChartLine}
        title="Nog geen voortgang"
        body="Log je eerste workout, dan zie je hier je gewichten, volume en records groeien."
        action={{ label: 'Eerste workout loggen', onPress: () => startWorkout() }}
      />
    );
  }

  async function pullToRefresh() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  const weeks = volumePerWeek(workouts, WEEKS);
  const records = personalRecords(workouts);

  return (
    <ScreenScroll gap={layout.sectionGap} onRefresh={pullToRefresh} refreshing={refreshing}>
      {/* Someone who only trains with body weight or on time has no volume to show. */}
      {weeks.some((w) => w.kg > 0) && (
        <View style={styles.section}>
          <Text style={styles.heading} accessibilityRole="header">
            Volume per week
          </Text>
          <VolumeChart weeks={weeks} units={units} />
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.heading} accessibilityRole="header">
          Records
        </Text>
        <ListSection footer="Je zwaarste set per oefening, of de meeste reps of langste tijd.">
          {records.map((r) => (
            <ListRow key={r.exerciseId} label={r.name} value={setText(r.best, units)} />
          ))}
        </ListSection>
      </View>

      <View style={styles.section}>
        <Text style={styles.heading} accessibilityRole="header">
          Laatste workouts
        </Text>
        <ListSection>
          {workouts.slice(0, RECENT).map((w) => (
            <ListRow
              key={w.id}
              label={w.name}
              value={`${dateText(new Date(w.started_at))} · ${setsText(setCount(w))}`}
              accessibilityHint="Opent de workout"
              onPress={() => router.push({ pathname: '/workout/[id]', params: { id: w.id } })}
            />
          ))}
        </ListSection>
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCanvas },
  section: { gap: space[3] },
  heading: { ...typography.headline, color: colors.textPrimary },
});
