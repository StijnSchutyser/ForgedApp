import { useEffect } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { useReplies } from '../replies/RepliesProvider';
import type { Reply } from '../replies/types';
import { useNotifications } from './NotificationsProvider';
import { useRegularCheck } from './useRegularCheck';

/** On a phone that hasn't kept track yet, older replies than this aren't news. */
const NEWS_MS = 7 * 24 * 60 * 60 * 1000;

/** A reply that was changed is news again. */
const keyOf = ({ id, sent_at }: Reply) => `${id} ${sent_at}`;

/** The replies that weren't there before, oldest first. Remembers them, so each one is news only once. */
function takeNewReplies(replies: Reply[], userId: string) {
  const storageKey = `forged.workoutReplies.${userId}`;
  const saved = localStorage.getItem(storageKey);
  const seen = saved ? (JSON.parse(saved) as string[]) : null;
  localStorage.setItem(storageKey, JSON.stringify(replies.map(keyOf)));
  return replies
    .filter((r) => (seen ? !seen.includes(keyOf(r)) : Date.now() - Date.parse(r.sent_at) < NEWS_MS))
    .reverse();
}

/**
 * Tells the user that their trainer wrote back on a workout. While the app is closed nothing arrives:
 * that needs push from a server.
 */
export default function ReplyNotifier() {
  const { session } = useAuth();
  const { replies, refresh } = useReplies();
  const { notify } = useNotifications();
  const userId = session?.user.id;

  useRegularCheck(refresh);

  useEffect(() => {
    if (!replies || !userId) return;
    const fresh = takeNewReplies(replies, userId);
    (async () => {
      for (const reply of fresh) {
        // Not what it says: this can show on the lock screen.
        await notify({
          kind: 'workout',
          title: 'Antwoord bij je workout',
          body: `${reply.trainer_name ?? 'Je Personal Trainer'} schreef iets bij een van je workouts.`,
          href: `/workout/${reply.workout_id}`,
        });
      }
    })();
  }, [replies, userId, notify]);

  return null;
}
