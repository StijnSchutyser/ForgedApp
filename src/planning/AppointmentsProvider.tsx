import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { fetchAppointments } from './appointmentsApi';
import { dateOf, dayOf, rangeOfMonth } from './calendar';
import type { Appointment } from './types';

type AppointmentsState = {
  /** The appointments in the six weeks around the month of this day; undefined until they are loaded. */
  around: (day: number) => Appointment[] | undefined;
  /** Loads those again. Throws when that fails. */
  load: (day: number) => Promise<void>;
  find: (id: string) => Appointment | undefined;
  /** After saving: shows it right away. */
  put: (appointment: Appointment) => void;
  /** After deleting. */
  remove: (id: string) => void;
};

const AppointmentsContext = createContext<AppointmentsState>({
  around: () => undefined,
  load: async () => {},
  find: () => undefined,
  put: () => {},
  remove: () => {},
});

/** By the first day of the six weeks. */
type Months = Record<number, Appointment[]>;

/** The trainer's appointments, shared by the calendar and the page of one appointment. */
export function AppointmentsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // Remembers whose these are, so another account never sees them.
  const [loaded, setLoaded] = useState<{ userId: string | null; months: Months }>({ userId: null, months: {} });
  /** Goes up with every change, so an answer from before that change isn't used. */
  const changes = useRef(0);

  const update = useCallback(
    (change: (months: Months) => Months) =>
      setLoaded((now) => ({ userId, months: change(now.userId === userId ? now.months : {}) })),
    [userId],
  );

  const load = useCallback(
    async (day: number) => {
      const { from, until } = rangeOfMonth(day);
      let before: number;
      let found: Appointment[];
      do {
        before = changes.current;
        found = await fetchAppointments(dateOf(from), dateOf(until));
      } while (before !== changes.current);
      update((months) => ({ ...months, [from]: found }));
    },
    [update],
  );

  const change = useCallback(
    (id: string, appointment?: Appointment) => {
      changes.current++;
      update((months) =>
        Object.fromEntries(
          Object.entries(months).map(([key, list]) => {
            const from = Number(key);
            const others = list.filter((other) => other.id !== id);
            const fits = appointment && dayOf(appointment) >= from && dayOf(appointment) < from + 42;
            return [key, fits ? [...others, appointment].sort(byStart) : others];
          }),
        ),
      );
    },
    [update],
  );
  const put = useCallback((appointment: Appointment) => change(appointment.id, appointment), [change]);
  const remove = useCallback((id: string) => change(id), [change]);

  const months = loaded.userId === userId ? loaded.months : {};
  return (
    <AppointmentsContext.Provider
      value={{
        around: (day) => months[rangeOfMonth(day).from],
        load,
        find: (id) => Object.values(months).flat().find((appointment) => appointment.id === id),
        put,
        remove,
      }}
    >
      {children}
    </AppointmentsContext.Provider>
  );
}

const byStart = (a: Appointment, b: Appointment) => Date.parse(a.starts_at) - Date.parse(b.starts_at);

export function useAppointments() {
  return useContext(AppointmentsContext);
}
