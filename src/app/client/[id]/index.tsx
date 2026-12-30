import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Link2Off } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../../auth/AuthProvider';
import { openActionSheet } from '../../../components/ActionSheet';
import { ListRow, ListSection } from '../../../components/List';
import PrimaryButton from '../../../components/PrimaryButton';
import ProfileHeader from '../../../components/ProfileHeader';
import StepMeter from '../../../components/StepMeter';
import Warning from '../../../components/Warning';
import { FieldMessage } from '../../../components/TextField';
import { colors, layout, space, surfaces, typography } from '../../../design-system/theme';
import { parqYesCount, yesText } from '../../../forms/parqAdvice';
import { FORM_KEYS, FORMS } from '../../../forms/questions';
import { exercisesText } from '../../../plans/types';
import ClientMissing from '../../../pro/ClientMissing';
import { useClient, useClients } from '../../../pro/ClientsProvider';
import LastWorkout from '../../../pro/LastWorkout';
import { unlink } from '../../../pro/proApi';
import { signalsOf } from '../../../pro/signals';
import {
  ageText,
  displayName,
  experienceText,
  genderText,
  goalsText,
  heightText,
  timesPerWeek,
  weightText,
} from '../../../profile/format';
import { useProfile } from '../../../profile/ProfileProvider';
import { dateText, shortDate } from '../../../workouts/format';
import { trainedDaysThisWeek } from '../../../workouts/stats';

/** A client, as their trainer sees them: to send and change plans, and to follow their training. */
export default function ClientScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const { profile: own } = useProfile();
  const { client, failed, refresh } = useClient(id);
  const [refreshing, setRefreshing] = useState(false);
  const [unlinking, setUnlinking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Everything the client reported is on this page, so from here on it no longer asks for attention in the list.
  const { markSeen } = useClients();
  useEffect(() => {
    if (!client) return;
    markSeen(id, signalsOf({ workouts: client.workouts, parq: client.forms?.find((f) => f.form === 'parq') ?? null }));
  }, [client, id, markSeen]);

  if (!client || !session) {
    return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;
  }

  // In the trainer's own units.
  const profile = { ...client.profile, unit_system: own?.unit_system ?? 'metric' };
  const name = displayName(profile, 'Klant zonder naam');
  const last = client.workouts[0];
  const days = trainedDaysThisWeek(client.workouts).filter(Boolean).length;

  const goal = profile.weekly_goal;
  const weekText = `${goal ? `${days} van ${goal}` : days} ${(goal ?? days) === 1 ? 'dag' : 'dagen'}`;

  function confirmUnlink(trainerId: string) {
    openActionSheet({
      icon: Link2Off,
      title: `Koppeling met ${name} stoppen?`,
      body: 'Je ziet de gegevens en workouts dan niet meer. De schema’s blijven bij je klant. Opnieuw koppelen kan met een nieuwe QR-code.',
      actions: [
        {
          label: 'Koppeling stoppen',
          variant: 'danger',
          onPress: async () => {
            setUnlinking(true);
            setError(null);
            try {
              await unlink(trainerId, id);
              router.back();
            } catch {
              setError('De koppeling kon niet gestopt worden. Probeer het opnieuw.');
              setUnlinking(false);
            }
          },
        },
      ],
      cancel: 'Gekoppeld blijven',
    });
  }

  async function pullToRefresh() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: name }} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={pullToRefresh} tintColor={colors.textMuted} />}
      >
        <ProfileHeader name={name} detail={goalsText(profile)} avatarUrl={profile.avatar_url} seed={id} centered />
        <View style={styles.week} accessible accessibilityLabel={`Deze week ${weekText} getraind`}>
          <View style={styles.weekTexts}>
            <Text style={styles.weekTitle}>Deze week</Text>
            <Text style={styles.weekValue}>{weekText}</Text>
          </View>
          {!!goal && <StepMeter done={days} total={goal} large />}
        </View>
        <LastWorkout
          replies={client.replies}
          workouts={client.workouts}
          parq={client.forms?.find((f) => f.form === 'parq')}
          onOpenWorkout={(workoutId) =>
            router.push({ pathname: '/client/[id]/workout/[workoutId]', params: { id, workoutId } })
          }
          onOpenParq={() => router.push({ pathname: '/client/[id]/form/[form]', params: { id, form: 'parq' } })}
        />
        <View style={styles.actions}>
          <PrimaryButton
            label="Schema sturen"
            onPress={() => router.push({ pathname: '/client/[id]/send', params: { id } })}
          />
          <PrimaryButton
            label="Rapport maken"
            variant="secondary"
            onPress={() => router.push({ pathname: '/client/[id]/report/new', params: { id } })}
          />
        </View>

        <ListSection title="Opvolgen" large>
          <ListRow
            label="Toen en nu"
            detail="De beste sets van twee periodes"
            onPress={() => router.push({ pathname: '/client/[id]/compare', params: { id } })}
          />
          <ListRow
            label="Voortgang"
            detail="Volume per week en records"
            onPress={() => router.push({ pathname: '/client/[id]/progress', params: { id } })}
          />
          <ListRow
            label="Voorbije workouts"
            detail={last ? `Laatste op ${dateText(new Date(last.started_at))}` : 'Nog geen workouts'}
            badge={last && String(client.workouts.length)}
            onPress={() => router.push({ pathname: '/client/[id]/workouts', params: { id } })}
          />
          {!!client.reports?.length && (
            <ListRow
              label="Gestuurde rapporten"
              detail={`Laatste op ${dateText(new Date(client.reports[0].created_at))}`}
              badge={String(client.reports.length)}
              onPress={() => router.push({ pathname: '/client/[id]/reports', params: { id } })}
            />
          )}
        </ListSection>

        {client.forms && (
          <ListSection title="Formulieren" large>
            {FORM_KEYS.map((key) => {
              const sent = client.forms?.find((f) => f.form === key);
              if (!sent) return <ListRow key={key} label={FORMS[key].title} value="Nog niet ingevuld" />;
              const yes = key === 'parq' ? parqYesCount(sent.answers) : 0;
              return (
                <ListRow
                  key={key}
                  label={FORMS[key].title}
                  detail={yes > 0 ? <Warning text={yesText(yes)} /> : undefined}
                  value={shortDate(new Date(sent.submitted_at))}
                  accessibilityHint="Opent de antwoorden"
                  onPress={() => router.push({ pathname: '/client/[id]/form/[form]', params: { id, form: key } })}
                />
              );
            })}
          </ListSection>
        )}

        <ListSection title="Schema’s" large>
          {client.plans.length === 0 ? (
            <ListRow label="Nog geen schema’s" disabled />
          ) : (
            // Archived ones last.
            [...client.plans.filter((p) => !p.archived_at), ...client.plans.filter((p) => p.archived_at)].map((plan) => (
              <ListRow
                key={plan.id}
                label={plan.name}
                detail={
                  plan.archived_at
                    ? 'Gearchiveerd, enkel voor jou'
                    : plan.trainer_id === session.user.id
                      ? 'Door jou gestuurd'
                      : undefined
                }
                value={exercisesText(plan)}
                accessibilityHint="Opent het schema om het aan te passen"
                onPress={() => router.push({ pathname: '/client/[id]/plan/[planId]', params: { id, planId: plan.id } })}
              />
            ))
          )}
        </ListSection>

        <ListSection title="Over je klant" large>
          <ListRow label="Weekdoel" value={profile.weekly_goal ? timesPerWeek(profile.weekly_goal) : 'Niet opgegeven'} />
          <ListRow label="Ervaring" value={experienceText(profile)} />
        </ListSection>

        <ListSection title="Lichaam" large>
          <ListRow label="Geslacht" value={genderText(profile)} />
          <ListRow label="Leeftijd" value={ageText(profile)} />
          <ListRow label="Lengte" value={heightText(profile)} />
          <ListRow label="Gewicht" value={weightText(profile)} />
        </ListSection>

        {(error || failed) && <FieldMessage text={error ?? 'Vernieuwen is niet gelukt. Je ziet de vorige gegevens.'} />}
        <PrimaryButton
          label="Koppeling stoppen"
          variant="destructive"
          onPress={() => confirmUnlink(session.user.id)}
          loading={unlinking}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  week: { ...surfaces.card, padding: space[4], gap: space[3] },
  weekTexts: { flexDirection: 'row', justifyContent: 'space-between', gap: space[3] },
  weekTitle: { ...typography.headline, color: colors.textPrimary },
  weekValue: { ...typography.body, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  actions: { gap: space[3] },
});
