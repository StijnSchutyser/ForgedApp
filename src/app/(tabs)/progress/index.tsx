import { router } from 'expo-router';
import { ChartLine, CloudOff, History } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import EmptyState from '../../../components/EmptyState';
import IconTile from '../../../components/IconTile';
import { ListRow, ListSection } from '../../../components/List';
import ScreenScroll from '../../../components/ScreenScroll';
import SectionHeading from '../../../components/SectionHeading';
import { colors, layout, space } from '../../../design-system/theme';
import { useProfile } from '../../../profile/ProfileProvider';
import { comparisons, firstChoice } from '../../../progress/compare';
import { summary } from '../../../progress/text';
import ReportRows from '../../../reports/ReportRows';
import { useReports } from '../../../reports/ReportsProvider';
import { senderName } from '../../../reports/types';
import { dateText, setsText } from '../../../workouts/format';
import RecordsSection from '../../../workouts/RecordsSection';
import { setCount, volumePerWeek } from '../../../workouts/stats';
import { useStartWorkout } from '../../../workouts/useStartWorkout';
import VolumeHero from '../../../workouts/VolumeHero';
import { useWorkouts } from '../../../workouts/WorkoutsProvider';

const WEEKS = 8;
const RECENT = 3;

/** Voortgang tab: volume per week, the best set of every exercise and the latest workouts. */
export default function ProgressScreen() {
  const { workouts, failed, refresh } = useWorkouts();
  const { profile } = useProfile();
  const { reports, refresh: refreshReports } = useReports();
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
    await Promise.all([refresh(), refreshReports()]);
    setRefreshing(false);
  }

  const weeks = volumePerWeek(workouts, WEEKS);
  const comparison = firstChoice(comparisons(workouts));

  return (
    <ScreenScroll
      gap={layout.sectionGap}
      onRefresh={pullToRefresh}
      refreshing={refreshing}
      // Someone who only trains with body weight or on time has no volume to show.
      hero={weeks.some((w) => w.kg > 0) ? <VolumeHero weeks={weeks} units={units} /> : undefined}
    >
      {comparison && (
        <ListSection>
          <ListRow
            label="Toen en nu"
            detail={summary(comparison)}
            leading={<IconTile icon={History} tone="ember" />}
            onPress={() => router.push('/compare')}
          />
        </ListSection>
      )}

      {!!reports?.length && (
        <View style={styles.section}>
          <SectionHeading>Van je trainer</SectionHeading>
          <ReportRows
            reports={reports}
            label={(report) => `Rapport van ${senderName(report)}`}
            onOpen={(id) => router.push({ pathname: '/report/[id]', params: { id } })}
            limit={RECENT}
            onAll={() => router.push('/report/all')}
          />
        </View>
      )}

      <RecordsSection
        workouts={workouts}
        units={units}
        onOpen={(id) => router.push({ pathname: '/exercise/[id]', params: { id } })}
      />

      <View style={styles.section}>
        <SectionHeading>Laatste workouts</SectionHeading>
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
          {workouts.length > RECENT && (
            <ListRow label={`Alle ${workouts.length} workouts`} onPress={() => router.push('/workout/all')} />
          )}
        </ListSection>
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCanvas },
  section: { gap: space[3] },
});
