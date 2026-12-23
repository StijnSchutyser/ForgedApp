import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { dayNumber, mondayOf, weekOf } from '../lib/weeks';
import { useProfile } from '../profile/ProfileProvider';
import { streakWeeks, trainedDaysThisWeek } from '../workouts/stats';
import { nextNudge, type Nudge } from '../workouts/weeklyGoal';
import { useWorkouts } from '../workouts/WorkoutsProvider';
import { ANDROID_CHANNEL, ensureAndroidChannel } from './channel';
import { useNotifications } from './NotificationsProvider';

const IDS = ['weekly-goal-this-week', 'weekly-goal-next-week'];

/**
 * Plans a lock screen nudge for when the weekly goal gets tight: at most one a week. The phone can't
 * check anything while the app is closed, so the nudge is planned as if the user won't train, and
 * planned again after every workout. Next week is planned too, for who doesn't open the app.
 */
export default function WeeklyGoalReminder() {
  const { session } = useAuth();
  const { profile } = useProfile();
  const { workouts } = useWorkouts();
  const { enabled } = useNotifications();
  const userId = session?.user.id;
  const goal = profile?.weekly_goal;
  const startedAt = profile?.onboarding_completed_at;

  useEffect(() => {
    if (!workouts || !userId) return;
    // Remember what was planned: once this week's nudge has arrived, don't send another one.
    const key = `forged.weeklyGoalNudges.${userId}`;
    if (!enabled || !goal) {
      localStorage.removeItem(key);
      return void plan([null, null]);
    }

    const now = new Date();
    const thisWeek = weekOf(dayNumber(now));
    const started = startedAt ? new Date(startedAt) : null;
    const trainedDays = trainedDaysThisWeek(workouts, now);
    const streak = streakWeeks(workouts, now);

    const planned = JSON.parse(localStorage.getItem(key) ?? '[]') as number[];
    const arrived = planned.find((t) => t <= now.getTime() && weekOf(dayNumber(new Date(t))) === thisWeek);

    const current = arrived ? null : nextNudge({ goal, trainedDays, startedAt: started, streak, from: now });
    const next = nextNudge({
      goal,
      trainedDays: Array<boolean>(7).fill(false),
      startedAt: started,
      // Without a workout this week, the streak is already gone by then.
      streak: trainedDays.some(Boolean) ? streak : 0,
      from: mondayOf(thisWeek + 1),
    });
    const dates = [arrived, current?.date.getTime(), next?.date.getTime()].filter((t) => t !== undefined);
    localStorage.setItem(key, JSON.stringify(dates));
    plan([current, next]);
  }, [workouts, userId, goal, startedAt, enabled]);

  // Signed out: the next person on this phone must not get these.
  useEffect(() => () => void plan([null, null]), []);

  return null;
}

let queue = Promise.resolve();

/** Replaces the planned nudges, one call after the other so an older plan can't win. */
function plan(nudges: (Nudge | null)[]) {
  queue = queue
    .then(async () => {
      await Promise.all(IDS.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
      if (nudges.some(Boolean)) await ensureAndroidChannel();
      for (const [i, nudge] of nudges.entries()) {
        if (!nudge) continue;
        await Notifications.scheduleNotificationAsync({
          identifier: IDS[i],
          content: { title: nudge.title, body: nudge.body, data: { kind: 'streak', href: '/' } },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: nudge.date,
            channelId: ANDROID_CHANNEL,
          },
        });
      }
    })
    // A nudge that can't be planned must never get in the way of the app.
    .catch(() => {});
}
