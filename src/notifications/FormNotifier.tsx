import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { useAuth } from '../auth/AuthProvider';
import { fetchSubmissions, type FormSubmission } from '../forms/formsApi';
import { trainerNames, useForms } from '../forms/FormsProvider';
import { FORMS, type FormKey } from '../forms/questions';
import { usePro } from '../pro/ProProvider';
import { displayName } from '../profile/format';
import { useNotifications } from './NotificationsProvider';

/** How often to look while the app is open. */
const CHECK_MS = 60_000;
/** On a phone that hasn't kept track yet, older forms than this aren't news. */
const NEWS_MS = 7 * 24 * 60 * 60 * 1000;

/** Runs check right away, when the app comes back, and every minute while it is open. */
function useRegularCheck(check: () => void) {
  useEffect(() => {
    check();
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') check();
    }, CHECK_MS);
    return () => {
      appState.remove();
      clearInterval(timer);
    };
  }, [check]);
}

/**
 * Tells a client which forms their trainer is waiting for, and a trainer which forms their clients
 * sent. While the app is closed nothing arrives: that needs push from a server.
 */
export default function FormNotifier() {
  const { account } = usePro();
  return (
    <>
      <TodoNotifier />
      {account && <SubmissionNotifier />}
    </>
  );
}

function TodoNotifier() {
  const { session } = useAuth();
  const { todos, trainers, refresh } = useForms();
  const { notify } = useNotifications();
  const userId = session?.user.id;

  useRegularCheck(refresh);

  useEffect(() => {
    if (!todos || !userId) return;
    // Without a trainer there is nothing to do, so linking again tells it again.
    const key = `forged.formTodos.${userId}`;
    const told = JSON.parse(localStorage.getItem(key) ?? '[]') as FormKey[];
    localStorage.setItem(key, JSON.stringify(todos));
    (async () => {
      // The newest is on top in the list, so the first one to do goes last.
      for (const form of todos.filter((todo) => !told.includes(todo)).reverse()) {
        await notify({
          kind: 'form',
          title: `Vul ${FORMS[form].inText} in`,
          body: `Een to-do voor ${trainerNames(trainers)}: ${FORMS[form].detail.toLowerCase()}.`,
          href: `/form/${form}`,
        });
      }
    })();
  }, [todos, trainers, userId, notify]);

  return null;
}

const idOf = (s: FormSubmission) => `${s.client_id}:${s.form}:`;

function SubmissionNotifier() {
  const { session } = useAuth();
  const { notify } = useNotifications();
  const userId = session?.user.id;
  // notify changes with every notification; that is no reason to look again.
  const notifyRef = useRef(notify);
  useEffect(() => {
    notifyRef.current = notify;
  }, [notify]);

  const check = useCallback(async () => {
    if (!userId) return;
    // A check that fails is tried again a minute later.
    const submissions = await fetchSubmissions().catch(() => null);
    if (!submissions) return;
    // Read and written without a pause in between, so two checks at once never tell the same twice.
    const key = `forged.clientForms.${userId}`;
    const saved = localStorage.getItem(key);
    const seen = saved ? (JSON.parse(saved) as string[]) : null;
    localStorage.setItem(key, JSON.stringify(submissions.map((s) => idOf(s) + s.submitted_at)));
    const fresh = submissions.filter((s) =>
      seen ? !seen.includes(idOf(s) + s.submitted_at) : Date.now() - Date.parse(s.submitted_at) < NEWS_MS,
    );
    for (const s of fresh) {
      const again = seen?.some((id) => id.startsWith(idOf(s)));
      const { inText } = FORMS[s.form];
      // No answers here: this can show on the lock screen.
      await notifyRef.current({
        kind: 'form',
        side: 'pro',
        title: again ? 'Antwoorden aangepast' : 'Formulier ingevuld',
        body: `${displayName(s, 'Een klant')} ${again ? `paste ${inText} aan` : `vulde ${inText} in`}. Bekijk de antwoorden.`,
        href: `/client/${s.client_id}/form/${s.form}`,
      });
    }
  }, [userId]);

  useRegularCheck(check);

  return null;
}
