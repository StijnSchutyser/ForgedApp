import { router, useLocalSearchParams } from 'expo-router';
import { Check, Trophy } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import FloatingPanel from '../../components/FloatingPanel';
import IconTile from '../../components/IconTile';
import PrimaryButton from '../../components/PrimaryButton';
import { linear } from '../../design-system/gradient';
import { colors, gradients, layout, radius, space, surfaces, typography } from '../../design-system/theme';
import { amountUnit } from '../../exercises/amount';
import { useProfile } from '../../profile/ProfileProvider';
import { longDate, setText } from '../../workouts/format';
import { newRecords, streakWeeks, trainedDaysThisWeek } from '../../workouts/stats';
import type { Workout } from '../../workouts/types';
import { useWorkouts } from '../../workouts/WorkoutsProvider';
import WorkoutStats from '../../workouts/WorkoutStats';

const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** Right after saving a workout: what it brought. The sets themselves are one tap further. */
export default function WorkoutDoneScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { workouts } = useWorkouts();
  const { profile } = useProfile();
  const { top } = useSafeAreaInsets();
  const units = profile?.unit_system ?? 'metric';
  const workout = workouts?.find((w) => w.id === id);
  const records = workout ? newRecords(workout, workouts ?? []) : [];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="never">
        <View style={[styles.hero, { paddingTop: top + space[8] }]}>
          <IconTile icon={Check} size={56} tone="ember" />
          <View style={styles.titles}>
            <Text style={styles.title} accessibilityRole="header">
              Workout klaar
            </Text>
            {/* Without the list of workouts (no connection just now) the workout itself is still saved. */}
            <Text style={styles.subtitle}>
              {workout ? `${workout.name} op ${longDate(new Date(workout.started_at))}` : 'Je workout is bewaard.'}
            </Text>
          </View>
          {workout && (
            <FloatingPanel>
              <WorkoutStats workout={workout} units={units} />
            </FloatingPanel>
          )}
        </View>

        <View style={styles.cards}>
          {records.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardHead}>
                <IconTile icon={Trophy} tone="ember" />
                <Text style={styles.cardTitle} accessibilityRole="header">
                  {records.length === 1 ? '1 nieuw record' : `${records.length} nieuwe records`}
                </Text>
              </View>
              {records.map(({ exerciseId, name, best, previous }) => {
                const unit = amountUnit(exerciseId);
                return (
                  <View key={exerciseId} style={styles.record} accessible>
                    <Text style={styles.recordName}>{name}</Text>
                    <View style={styles.recordTexts}>
                      <Text style={styles.recordBest}>{setText(best, units, unit)}</Text>
                      <Text style={styles.recordPrevious}>Vorige beste {setText(previous, units, unit)}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
          {workout && <WeekSummary workouts={workouts ?? []} goal={profile?.weekly_goal ?? null} />}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton label="Klaar" onPress={leave} />
        {workout && (
          <PrimaryButton
            label="Alle sets bekijken"
            variant="plain"
            onPress={() => router.replace({ pathname: '/workout/[id]', params: { id: workout.id } })}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

/** Where this workout leaves the user in their week. */
function WeekSummary({ workouts, goal }: { workouts: Workout[]; goal: number | null }) {
  const days = trainedDaysThisWeek(workouts).filter(Boolean).length;
  const weeks = streakWeeks(workouts);
  const left = goal ? goal - days : 0;
  const streak = weeks > 1 ? `Je bent ${weeks} weken op rij goed bezig.` : 'Een sterke start. Volgende week weer?';
  const counter = goal ? `${days} van ${goal} ${goal === 1 ? 'dag' : 'dagen'}` : `${days} ${days === 1 ? 'dag' : 'dagen'}`;
  return (
    <View style={styles.card} accessible>
      <View style={styles.cardHead}>
        <Text style={styles.cardTitle}>{goal && left <= 0 ? 'Weekdoel gehaald' : 'Deze week'}</Text>
        <Text style={styles.counter}>{counter}</Text>
      </View>
      {goal && (
        <View style={styles.track}>
          <View style={[styles.trackDone, { width: `${Math.min(1, days / goal) * 100}%` }]} />
        </View>
      )}
      <Text style={styles.body}>
        {left > 0 ? `Nog ${left} ${left === 1 ? 'workout' : 'workouts'} tot je weekdoel.` : streak}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: space[6] },
  hero: { paddingHorizontal: layout.screenMargin, paddingBottom: layout.linkGap, gap: space[4] },
  titles: { gap: space[1], marginBottom: space[2] },
  title: { ...typography.display, color: colors.textPrimary },
  subtitle: { ...typography.headline, fontFamily: typography.body.fontFamily, color: colors.textPrimary },
  cards: { paddingHorizontal: layout.screenMargin, gap: layout.linkGap },
  card: { ...surfaces.card, padding: space[4], gap: space[3] },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  cardTitle: { ...typography.title, flex: 1, color: colors.textPrimary },
  counter: { ...typography.label, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  track: { height: space[2], borderRadius: radius.pill, backgroundColor: colors.ring, overflow: 'hidden' },
  trackDone: { height: '100%', borderRadius: radius.pill, backgroundImage: linear(gradients.progress, 90) },
  body: { ...typography.body, color: colors.textSecondary },
  record: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingTop: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderDivider,
  },
  recordName: { ...typography.body, flex: 1, color: colors.textPrimary },
  recordTexts: { alignItems: 'flex-end', flexShrink: 1 },
  recordBest: { ...typography.headline, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  recordPrevious: { ...typography.label, fontVariant: ['tabular-nums'], color: colors.textMuted },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[1] },
});
