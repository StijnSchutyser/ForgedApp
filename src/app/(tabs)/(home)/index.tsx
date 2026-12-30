import { router, useFocusEffect } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../../../auth/AuthProvider';
import GlassIconButton from '../../../components/GlassIconButton';
import ScreenScroll from '../../../components/ScreenScroll';
import { FieldMessage } from '../../../components/TextField';
import { colors, space, typography } from '../../../design-system/theme';
import { useForms } from '../../../forms/FormsProvider';
import { greetingFor } from '../../../home/greeting';
import NextWorkoutCard from '../../../home/NextWorkoutCard';
import AppointmentCard from '../../../home/AppointmentCard';
import NotificationNudge from '../../../home/NotificationNudge';
import TodoCard from '../../../home/TodoCard';
import { useNotifications } from '../../../notifications/NotificationsProvider';
import WeekCard from '../../../home/WeekCard';
import { useMyAppointments } from '../../../planning/MyAppointmentsProvider';
import { nextPlan } from '../../../plans/nextPlan';
import { usePlans } from '../../../plans/PlansProvider';
import { useProfile } from '../../../profile/ProfileProvider';
import { useDraft } from '../../../workouts/DraftProvider';
import { streakWeeks, trainedDaysThisWeek } from '../../../workouts/stats';
import { useStartWorkout } from '../../../workouts/useStartWorkout';
import { weekStatus } from '../../../workouts/weeklyGoal';
import { useWorkouts } from '../../../workouts/WorkoutsProvider';

/** Home tab: greeting, the next workout and this week. */
export default function HomeScreen() {
  const { session } = useAuth();
  const { profile } = useProfile();
  const firstName = profile?.first_name;

  const [now, setNow] = useState(() => new Date());
  const { unreadCount } = useNotifications();

  const { workouts, failed, refresh: refreshWorkouts } = useWorkouts();
  const { refresh: refreshForms } = useForms();
  const { plans, failed: plansFailed, refresh: refreshPlans } = usePlans();
  const { refresh: refreshAppointments } = useMyAppointments();
  const { draft } = useDraft();
  const startWorkout = useStartWorkout();

  const trainedDays = trainedDaysThisWeek(workouts ?? [], now);
  const goal = profile?.weekly_goal ?? null;
  const startedAt = profile?.onboarding_completed_at ? new Date(profile.onboarding_completed_at) : null;

  // Without the workouts it isn't known whose turn it is, unless they can't be loaded.
  const known = plans && (workouts || failed);
  const next = known ? nextPlan(plans, workouts ?? [], now) : plansFailed ? null : undefined;

  // A trainer can send a plan while the app is open, and the day can change.
  useFocusEffect(
    useCallback(() => {
      setNow(new Date());
      refreshPlans();
      refreshAppointments();
    }, [refreshPlans, refreshAppointments]),
  );

  function refresh() {
    refreshWorkouts();
    refreshForms();
    setNow(new Date());
    refreshPlans();
    refreshAppointments();
  }

  return (
    <ScreenScroll onRefresh={refresh}>
      <View style={styles.introRow}>
        <View style={styles.intro}>
          <Text style={styles.title} accessibilityRole="header">
            {firstName ? `${greetingFor(now)}, ${firstName}` : greetingFor(now)}
          </Text>
        </View>
        <GlassIconButton
          icon={Bell}
          accessibilityLabel="Meldingen"
          badge={unreadCount > 0}
          onPress={() => router.push('/notifications')}
        />
      </View>

      <NextWorkoutCard
        active={draft}
        onContinue={() => router.push('/workout/active')}
        next={next}
        onStart={startWorkout}
        onChoosePlan={() => router.push('/plans')}
        onNewPlan={() => router.push('/plan/new')}
        now={now}
      />
      {failed && <FieldMessage text="Je workouts konden niet geladen worden. Trek omlaag om het opnieuw te proberen." />}
      <AppointmentCard now={now} />
      {session && <TodoCard userId={session.user.id} />}
      <WeekCard
        trainedDays={trainedDays}
        goal={goal}
        // Before the workouts are loaded, "you're behind" could be wrong.
        status={goal && workouts ? weekStatus({ goal, trainedDays, startedAt, now }) : null}
        onSetGoal={() => router.push({ pathname: '/profile-edit/[field]', params: { field: 'weekly-goal' } })}
        streakWeeks={streakWeeks(workouts ?? [], now)}
        today={now}
      />
      {session && goal && !!workouts?.length && <NotificationNudge key={session.user.id} userId={session.user.id} />}
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  introRow: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingBottom: space[2] },
  intro: { flex: 1 },
  title: { ...typography.display, color: colors.textPrimary },
});
