import { useLocalSearchParams } from 'expo-router';

import { dayNumber, fromIsoDay } from '../../lib/weeks';
import AppointmentForm from '../../planning/AppointmentForm';

/** Around when to start, on another day than today. */
const MORNING = 9 * 60;
const LAST_START = 23 * 60;

/** Plans an appointment, on the day (and hour) that was open or tapped in the calendar. */
export default function NewAppointmentScreen() {
  const params = useLocalSearchParams<{ day?: string; minutes?: string }>();
  const now = new Date();
  const today = dayNumber(now);
  const chosen = params.day && /^\d{4}-\d{2}-\d{2}$/.test(params.day) ? dayNumber(fromIsoDay(params.day)) : today;
  const nextHour = Math.min((now.getHours() + 1) * 60, LAST_START);
  const start = Number(params.minutes ?? NaN);
  return <AppointmentForm day={chosen} start={start >= 0 && start <= LAST_START ? start : chosen === today ? nextHour : MORNING} />;
}
