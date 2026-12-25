import { router } from 'expo-router';
import { ChartLine, CloudOff } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import EmptyState from '../../../components/EmptyState';
import { ListRow, ListSection } from '../../../components/List';
import ScreenScroll from '../../../components/ScreenScroll';
import SectionHeading from '../../../components/SectionHeading';
import { colors, layout, space } from '../../../design-system/theme';
import { useProfile } from '../../../profile/ProfileProvider';
import StrongerSection from '../../../progress/StrongerSection';
import ReportRows from '../../../reports/ReportRows';
import { useReports } from '../../../reports/ReportsProvider';
import { senderName } from '../../../reports/types';
import { dateText, setsText } from '../../../workouts/format';
import RecordsSection from '../../../workouts/RecordsSection';
import { setCount } from '../../../workouts/stats';
import { useStartWorkout } from '../../../workouts/useStartWorkout';
import VolumeSection from '../../../workouts/VolumeSection';
import { useWorkouts } from '../../../workouts/WorkoutsProvider';

const RECENT = 3;

/** Voortgang tab: what got stronger, the newest records, the latest workouts and the volume per week. */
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

  return (
    <ScreenScroll gap={layout.sectionGap} onRefresh={pullToRefresh} refreshing={refreshing}>
      <StrongerSection workouts={workouts} onOpen={() => router.push('/compare')} />

      {!!reports?.length && (
        <View style={styles.section}>
          <SectionHeading>Van je Personal Trainer</SectionHeading>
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
        onAll={() => router.push('/records')}
      />

      <ListSection title="Laatste workouts" large>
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
          <ListRow label="Alle workouts" badge={String(workouts.length)} onPress={() => router.push('/workout/all')} />
        )}
      </ListSection>

      <VolumeSection workouts={workouts} units={units} />
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCanvas },
  section: { gap: space[3] },
});
