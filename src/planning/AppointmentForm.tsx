import { router } from 'expo-router';
import { CalendarX, Check } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { openActionSheet } from '../components/ActionSheet';
import Avatar from '../components/Avatar';
import { ListRow, ListSection } from '../components/List';
import NumberField from '../components/NumberField';
import PrimaryButton from '../components/PrimaryButton';
import SearchField from '../components/SearchField';
import SegmentedControl from '../components/SegmentedControl';
import StepButton from '../components/StepButton';
import TextField, { FieldMessage } from '../components/TextField';
import Warning from '../components/Warning';
import { Icon } from '../design-system/Icon';
import { colors, layout, radius, space, surfaces, typography } from '../design-system/theme';
import { errorText } from '../lib/errors';
import { matches } from '../lib/text';
import { dayNumber, monthOf } from '../lib/weeks';
import { useClients } from '../pro/ClientsProvider';
import type { Client } from '../pro/types';
import { displayName } from '../profile/format';
import { dateText, longDate, monthText } from '../workouts/format';
import { deleteAppointment, saveAppointment } from './appointmentsApi';
import { useAppointments } from './AppointmentsProvider';
import { addMonths, clockText, dateOf, DAY_MINUTES, lengthText, momentOf, parseTime, timesText, whoOf } from './calendar';
import MonthDays from './MonthDays';
import PeriodBar from './PeriodBar';
import { NOTE_MAX, TITLE_MAX, type Appointment } from './types';

type Kind = 'client' | 'other';

const KINDS: { value: Kind; label: string }[] = [
  { value: 'client', label: 'Met een klant' },
  { value: 'other', label: 'Zonder klant' },
];

/** The buttons go per quarter of an hour. */
const STEP = 15;
const USUAL_LENGTH = 60;
/** With more clients than this there is a field to search them. */
const SEARCH_FROM = 6;

type Props = {
  /** Leave out for a new one. */
  appointment?: Appointment;
  day: number;
  /** In minutes after midnight. */
  start: number;
};

/** Everything of an appointment on one page: with whom, when, and a note. */
export default function AppointmentForm({ appointment, day: firstDay, start: firstStart }: Props) {
  const { clients, failed: clientsFailed, refresh: refreshClients } = useClients();
  const { around, load, put, remove } = useAppointments();

  const [kind, setKind] = useState<Kind>(appointment && !appointment.client_id ? 'other' : 'client');
  const [clientId, setClientId] = useState(appointment?.client_id ?? null);
  const [title, setTitle] = useState(appointment?.title ?? '');
  const [day, setDay] = useState(firstDay);
  const [month, setMonth] = useState(firstDay);
  const [choosingDay, setChoosingDay] = useState(false);
  const [time, setTime] = useState(clockText(firstStart));
  const [length, setLength] = useState(() =>
    appointment
      ? Math.round((Date.parse(appointment.ends_at) - Date.parse(appointment.starts_at)) / 60_000)
      : USUAL_LENGTH,
  );
  const [note, setNote] = useState(appointment?.note ?? '');
  const [busy, setBusy] = useState<'save' | 'delete' | null>(null);
  const [error, setError] = useState<string | null>(null);

  // The web version can open on this page, before the clients are there.
  useEffect(() => {
    if (!clients) refreshClients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshClients]);

  // To see what else is planned then. Without it the appointment can be saved just as well.
  const shownMonth = dayNumber(monthOf(day));
  const loaded = !!around(day);
  useEffect(() => {
    if (!loaded) load(shownMonth).catch(() => {});
  }, [loaded, load, shownMonth]);

  const start = parseTime(time);
  // An appointment stops at midnight at the latest.
  const longest = DAY_MINUTES - (start ?? 0);
  const minutes = Math.min(length, longest);
  const starts = momentOf(day, start ?? 0);
  const ends = momentOf(day, (start ?? 0) + minutes);
  const overlaps =
    start === null
      ? []
      : (around(day) ?? []).filter(
          (a) => a.id !== appointment?.id && Date.parse(a.starts_at) < +ends && Date.parse(a.ends_at) > +starts,
        );

  const complete = start !== null && (kind === 'client' ? !!clientId : !!title.trim());

  async function save() {
    setBusy('save');
    setError(null);
    try {
      const saved = await saveAppointment(
        {
          client_id: kind === 'client' ? clientId : null,
          title: kind === 'client' ? null : title.trim(),
          note: note.trim() || null,
          starts_at: starts.toISOString(),
          ends_at: ends.toISOString(),
        },
        appointment?.id,
      );
      put(saved);
      router.back();
    } catch (e) {
      setError(errorText(e, 'De afspraak kon niet opgeslagen worden. Probeer het opnieuw.'));
      setBusy(null);
    }
  }

  function confirmDelete(deleted: Appointment) {
    openActionSheet({
      icon: CalendarX,
      title: 'Afspraak verwijderen?',
      body: `${whoOf(deleted, clients).name}, ${longDate(new Date(deleted.starts_at))}, ${timesText(deleted)}.${
        deleted.client_id ? ' Ze verdwijnt ook bij je klant.' : ''
      }`,
      actions: [
        {
          label: 'Afspraak verwijderen',
          variant: 'danger',
          onPress: async () => {
            setBusy('delete');
            setError(null);
            try {
              await deleteAppointment(deleted.id);
              remove(deleted.id);
              router.back();
            } catch {
              setError('De afspraak kon niet verwijderd worden. Probeer het opnieuw.');
              setBusy(null);
            }
          },
        },
      ],
      cancel: 'Bewaren',
    });
  }

  const step = (by: number) => {
    if (start === null) return null;
    // To the next whole quarter: from 9:10 to 9:15.
    const next = by > 0 ? (Math.floor(start / STEP) + 1) * STEP : (Math.ceil(start / STEP) - 1) * STEP;
    return next >= 0 && next < DAY_MINUTES ? () => setTime(clockText(next)) : null;
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.group}>
          <SegmentedControl options={KINDS} value={kind} onChange={setKind} />
          {kind === 'client' ? (
            <ClientChoice
              clients={clients}
              failed={clientsFailed}
              onRetry={refreshClients}
              chosen={clientId}
              onChoose={setClientId}
            />
          ) : (
            <TextField
              label="Waarover gaat het?"
              placeholder="Bijvoorbeeld Kennismaking"
              value={title}
              onChangeText={setTitle}
              maxLength={TITLE_MAX}
              autoCapitalize="sentences"
              returnKeyType="done"
            />
          )}
        </View>

        <View style={styles.group}>
          <ListSection title="Wanneer">
            <ListRow
              label="Datum"
              value={`${dateText(dateOf(day))} ${dateOf(day).getFullYear()}`}
              spokenValue={`${longDate(dateOf(day))} ${dateOf(day).getFullYear()}`}
              expanded={choosingDay}
              accessibilityHint={choosingDay ? 'Sluit de kalender' : 'Opent de kalender'}
              onPress={() => {
                setMonth(day);
                setChoosingDay(!choosingDay);
              }}
            />
          </ListSection>
          {choosingDay && (
            <View style={styles.calendar}>
              <PeriodBar
                title={monthText(dateOf(month))}
                previous="Vorige maand"
                next="Volgende maand"
                onMove={(by) => setMonth(addMonths(month, by))}
              />
              <MonthDays
                month={monthOf(month)}
                selected={day}
                today={dayNumber(new Date())}
                onSelect={(chosen) => {
                  setDay(chosen);
                  setChoosingDay(false);
                }}
              />
            </View>
          )}
          <View style={styles.times}>
            <View style={styles.time}>
              <Text style={styles.timeLabel}>Begint om</Text>
              <View style={styles.stepper}>
                <StepButton more={false} accessibilityLabel="Vroeger beginnen" valueText={time} onPress={step(-1)} />
                <NumberField
                  time
                  size="large"
                  style={styles.field}
                  label="Beginuur"
                  value={time}
                  placeholder=""
                  onChangeText={setTime}
                  onBlur={() => start !== null && setTime(clockText(start))}
                />
                <StepButton more accessibilityLabel="Later beginnen" valueText={time} onPress={step(1)} />
              </View>
            </View>
            {start === null && <FieldMessage text="Vul een uur in, bijvoorbeeld 9:30." />}
            <View style={styles.time}>
              <Text style={styles.timeLabel}>Duurt</Text>
              <View style={styles.stepper}>
                <StepButton
                  more={false}
                  accessibilityLabel="Korter"
                  valueText={lengthText(minutes)}
                  onPress={minutes > STEP ? () => setLength((Math.ceil(minutes / STEP) - 1) * STEP) : null}
                />
                <Text style={[styles.field, styles.length]} maxFontSizeMultiplier={1.3}>
                  {lengthText(minutes)}
                </Text>
                <StepButton
                  more
                  accessibilityLabel="Langer"
                  valueText={lengthText(minutes)}
                  onPress={
                    minutes < longest
                      ? () => setLength(Math.min((Math.floor(minutes / STEP) + 1) * STEP, longest))
                      : null
                  }
                />
              </View>
            </View>
            {start !== null && <Text style={styles.until}>Tot {clockText(start + minutes)}</Text>}
          </View>
          {overlaps.map((other) => (
            <Warning key={other.id} text={`Overlapt met ${whoOf(other, clients).name}, ${timesText(other)}`} />
          ))}
        </View>

        <TextField
          label="Notitie (optioneel)"
          hint={kind === 'client' ? 'Alleen jij ziet dit. Je klant ziet wel wanneer de afspraak is.' : 'Alleen jij ziet dit.'}
          value={note}
          onChangeText={setNote}
          maxLength={NOTE_MAX}
          autoCapitalize="sentences"
          multiline
          numberOfLines={3}
        />

        {appointment && (
          <PrimaryButton
            label="Afspraak verwijderen"
            variant="destructive"
            onPress={() => confirmDelete(appointment)}
            loading={busy === 'delete'}
            disabled={busy === 'save'}
          />
        )}
      </ScrollView>
      <View style={styles.footer}>
        {error && <FieldMessage text={error} />}
        <PrimaryButton
          label={appointment ? 'Opslaan' : 'Inplannen'}
          onPress={save}
          loading={busy === 'save'}
          disabled={!complete || busy === 'delete'}
        />
      </View>
    </SafeAreaView>
  );
}

type ChoiceProps = {
  clients: Client[] | null;
  failed: boolean;
  onRetry: () => void;
  chosen: string | null;
  onChoose: (clientId: string) => void;
};

const nameOf = (client: Client) => displayName(client, 'Klant zonder naam');

/** The chosen client on one row, or everyone the trainer is linked to. */
function ClientChoice({ clients, failed, onRetry, chosen, onChoose }: ChoiceProps) {
  const [choosing, setChoosing] = useState(!chosen);
  const [query, setQuery] = useState('');

  if (!clients) {
    return (
      <ListSection>
        {failed ? (
          <ListRow label="Je klanten konden niet geladen worden" value="Opnieuw" onPress={onRetry} />
        ) : (
          <ListRow label="Je klanten worden geladen…" disabled />
        )}
      </ListSection>
    );
  }
  if (!choosing) {
    const client = clients.find((c) => c.client_id === chosen);
    const name = client ? nameOf(client) : 'Vroegere klant';
    return (
      <ListSection>
        <ListRow
          label={name}
          oneLine="label"
          detail={client ? undefined : 'Niet meer met je gekoppeld'}
          value="Wijzig"
          leading={<Avatar uri={client?.avatar_url} name={name} seed={chosen ?? name} size={40} />}
          accessibilityHint="Kiest een andere klant"
          onPress={() => setChoosing(true)}
        />
      </ListSection>
    );
  }
  if (clients.length === 0) {
    return <Text style={styles.nobody}>Je hebt nog geen gekoppelde klanten. Kies “Zonder klant” om toch iets in te plannen.</Text>;
  }

  const found = clients.filter((client) => matches(nameOf(client), query));
  return (
    <View style={styles.group}>
      {clients.length >= SEARCH_FROM && <SearchField value={query} onChangeText={setQuery} placeholder="Zoek een klant" />}
      {found.length === 0 ? (
        <Text style={styles.nobody}>Geen klant gevonden. Probeer een andere naam.</Text>
      ) : (
        <ListSection>
          {found.map((client) => (
            <ListRow
              key={client.client_id}
              label={nameOf(client)}
              oneLine="label"
              leading={<Avatar uri={client.avatar_url} name={nameOf(client)} seed={client.client_id} size={40} />}
              trailing={client.client_id === chosen ? <Icon icon={Check} color={colors.brandPrimary} /> : <View />}
              checked={client.client_id === chosen}
              onPress={() => {
                onChoose(client.client_id);
                setChoosing(false);
                setQuery('');
              }}
            />
          ))}
        </ListSection>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  group: { gap: space[3] },
  calendar: { ...surfaces.card, padding: space[3], gap: space[2] },
  times: { ...surfaces.card, padding: space[4], gap: space[3] },
  time: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3] },
  timeLabel: { ...typography.body, flexShrink: 1, color: colors.textPrimary },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  field: { width: space[12] * 2 },
  length: { ...typography.headline, borderRadius: radius.sm, textAlign: 'center', fontVariant: ['tabular-nums'], color: colors.textPrimary },
  until: { ...typography.body, textAlign: 'right', fontVariant: ['tabular-nums'], color: colors.textSecondary },
  nobody: { ...typography.body, color: colors.textSecondary, textAlign: 'center', paddingVertical: space[3] },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
