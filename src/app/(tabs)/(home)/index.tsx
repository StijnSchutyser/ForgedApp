import { router } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../../../auth/AuthProvider';
import GlassIconButton from '../../../components/GlassIconButton';
import ScreenScroll from '../../../components/ScreenScroll';
import { FieldMessage } from '../../../components/TextField';
import { colors, space, typography } from '../../../design-system/theme';
import { useForms } from '../../../forms/FormsProvider';
import { greetingFor, randomLine } from '../../../home/greeting';
import NextWorkoutCard from '../../../home/NextWorkoutCard';
import NotificationNudge from '../../../home/NotificationNudge';
import TodoCard from '../../../home/TodoCard';
import { useNotifications } from '../../../notifications/NotificationsProvider';
import WeekCard, { type PlannedWorkout } from '../../../home/WeekCard';
import { useProfile } from '../../../profile/ProfileProvider';
import { useDraft } from '../../../workouts/DraftProvider';
import { streakWeeks, trainedDaysThisWeek } from '../../../workouts/stats';
import { useStartWorkout } from '../../../workouts/useStartWorkout';
import { weekStatus } from '../../../workouts/weeklyGoal';
import { useWorkouts } from '../../../workouts/WorkoutsProvider';

/** No schedules exist yet. Later this comes from the schedule the user makes or follows. */
const NO_PLANNED_WORKOUTS: PlannedWorkout[] = [];

/** Home tab: greeting, the next workout and this week. Pull down for a new line. */
export default function HomeScreen() {
  const { session } = useAuth();
  const { profile } = useProfile();
  const firstName = profile?.first_name;

  // Picked when the screen opens and again on every pull to refresh.
  const [now, setNow] = useState(() => new Date());
  const { unreadCount } = useNotifications();
  const [line, setLine] = useState(() => randomLine());

  const { workouts, failed, refresh: refreshWorkouts } = useWorkouts();
  const { refresh: refreshForms } = useForms();
  const { draft } = useDraft();
  const startWorkout = useStartWorkout();

  const trainedDays = trainedDaysThisWeek(workouts ?? [], now);
  const goal = profile?.weekly_goal ?? null;
  const startedAt = profile?.onboarding_completed_at ? new Date(profile.onboarding_completed_at) : null;

  function refresh() {
    refreshWorkouts();
    refreshForms();
    setNow(new Date());
    setLine((previous) => randomLine(previous));
  }

  return (
    <ScreenScroll
      onRefresh={refresh}
      hero={
        <>
          <View style={styles.introRow}>
            <View style={styles.intro}>
              <Text style={styles.title} accessibilityRole="header">
                {firstName ? `${greetingFor(now)}, ${firstName}` : greetingFor(now)}
              </Text>
              <Text style={styles.subtitle}>{line}</Text>
            </View>
            <GlassIconButton
              icon={Bell}
              accessibilityLabel="Meldingen"
              badge={unreadCount > 0}
              onPress={() => router.push('/notifications')}
            />
          </View>

          <NextWorkoutCard
            onNewWorkout={() => router.push('/plans')}
            onQuickStart={() => startWorkout()}
            active={draft}
            onContinue={() => router.push('/workout/active')}
          />
        </>
      }
    >
      {failed && <FieldMessage text="Je workouts konden niet geladen worden. Trek omlaag om het opnieuw te proberen." />}
      {session && <TodoCard userId={session.user.id} />}
      <WeekCard
        trainedDays={trainedDays}
        goal={goal}
        // Before the workouts are loaded, "you're behind" could be wrong.
        status={goal && workouts ? weekStatus({ goal, trainedDays, startedAt, now }) : null}
        onSetGoal={() => router.push({ pathname: '/profile-edit/[field]', params: { field: 'weekly-goal' } })}
        planned={NO_PLANNED_WORKOUTS}
        streakWeeks={streakWeeks(workouts ?? [], now)}
        today={now}
      />
      {session && goal && !!workouts?.length && <NotificationNudge key={session.user.id} userId={session.user.id} />}
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  introRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space[3], minHeight: space[12] * 2 },
  intro: { flex: 1, gap: space[2] },
  title: { ...typography.display, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textPrimary },
});
