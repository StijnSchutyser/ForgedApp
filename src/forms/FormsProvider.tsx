import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { fetchTrainers } from '../pro/proApi';
import type { Trainer } from '../pro/types';
import { fetchForms, submitForm, type SubmittedForm } from './formsApi';
import { FORM_KEYS, type Answers, type FormKey } from './questions';

type Loaded = { userId: string; trainers: Trainer[]; forms: SubmittedForm[] };

type FormsState = {
  /** null until they are loaded. */
  trainers: Trainer[] | null;
  /** The forms the user sent; null until they are loaded. */
  forms: SubmittedForm[] | null;
  /** The forms the user's trainer is waiting for; null until that is known. Empty without a trainer. */
  todos: FormKey[] | null;
  failed: boolean;
  refresh: () => Promise<void>;
  /** Sends a form. Throws an Error with a message for the user when it fails. */
  send: (form: FormKey, answers: Answers) => Promise<void>;
};

const FormsContext = createContext<FormsState>({
  trainers: null,
  forms: null,
  todos: null,
  failed: false,
  refresh: async () => {},
  send: async () => {},
});

/**
 * The user's trainers and the forms for them. What is left to do follows from the two, so it is also
 * right for someone who linked before these forms existed, and on another device.
 */
export function FormsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // Remembers whose forms these are, so another account never sees them.
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++latest.current;
    if (!userId) return setLoaded(null);
    try {
      const [trainers, forms] = await Promise.all([fetchTrainers(), fetchForms()]);
      if (request !== latest.current) return;
      setLoaded({ userId, trainers, forms });
      setFailed(false);
    } catch {
      if (request === latest.current) setFailed(true);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const send = useCallback(async (form: FormKey, answers: Answers) => {
    await submitForm(form, answers);
    // Known without asking again. An answer that is still on its way is from before this.
    latest.current++;
    const sent = { form, answers, submitted_at: new Date().toISOString() };
    setLoaded((now) => now && { ...now, forms: [...now.forms.filter((f) => f.form !== form), sent] });
  }, []);

  const value = useMemo<FormsState>(() => {
    const own = loaded && loaded.userId === userId ? loaded : null;
    const todos = own && (own.trainers.length ? FORM_KEYS.filter((key) => !own.forms.some((f) => f.form === key)) : []);
    return { trainers: own?.trainers ?? null, forms: own?.forms ?? null, todos, failed, refresh, send };
  }, [loaded, userId, failed, refresh, send]);

  return <FormsContext.Provider value={value}>{children}</FormsContext.Provider>;
}

export function useForms() {
  return useContext(FormsContext);
}

/** "Stijn", or "Stijn en Lisa" with two trainers. */
export function trainerNames(trainers: Trainer[] | null) {
  const names = (trainers ?? []).map((t) => t.name).filter((name) => name !== null);
  if (names.length === 0) return 'je Personal Trainer';
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} en ${names.at(-1)}`;
}
