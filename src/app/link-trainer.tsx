import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Link2Off, UserCheck } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../auth/AuthProvider';
import { openActionSheet } from '../components/ActionSheet';
import Avatar from '../components/Avatar';
import { ListRow, ListSection } from '../components/List';
import PrimaryButton from '../components/PrimaryButton';
import StatusHero from '../components/StatusHero';
import { FieldMessage } from '../components/TextField';
import { colors, layout, space, surfaces, typography } from '../design-system/theme';
import { FORMS } from '../forms/questions';
import { useForms } from '../forms/FormsProvider';
import { qrText, readableCode } from '../pro/linkCode';
import { createLinkCode, fetchTrainers, unlink } from '../pro/proApi';
import QrCode from '../pro/QrCode';
import { useTrainers } from '../pro/TrainersProvider';
import type { LinkCode, Trainer } from '../pro/types';
import { shortDate } from '../workouts/format';
import { errorText } from '../lib/errors';

/** How often to check whether the trainer has scanned the code. */
const CHECK_MS = 3000;

const STEPS = [
  'Laat je Personal Trainer in Forged bij Klanten een klant toevoegen.',
  'Hou deze code voor de camera van je Personal Trainer.',
  'Je ziet het hier meteen als de koppeling gelukt is.',
];

/** Everything client_details() and client_forms_of() in Supabase share. Keep both lists complete: they are what the user agrees to. */
const SHARED = [
  ['Over jou', 'Naam, foto, geslacht, leeftijd, lengte en gewicht'],
  ['Je doelen', 'Ervaring, doelen en weekdoel'],
  ['Je schema’s', 'Met oefeningen en notities'],
  ['Je workouts', 'Met sets, gewichten, notities en je check-ins. Per workout kies je of je hem deelt'],
  ['Je formulieren', 'De PAR-Q en het intakeformulier, met je medische antwoorden'],
] as const;

/** Everything save_client_plan(), archive_client_plan(), delete_client_plan(), send_client_report() and reply_to_workout() let a trainer do, and planning appointments. */
const ALLOWED = [
  ['Schema’s sturen', 'Ze staan meteen tussen je eigen schema’s'],
  ['Je schema’s aanpassen', 'Ook de schema’s die je zelf maakte'],
  ['Je schema’s archiveren of verwijderen', 'Ook de schema’s die je zelf maakte. Je ziet ze dan niet meer'],
  ['Rapporten sturen', 'Een overzicht van je vooruitgang, uit de workouts die je deelt'],
  ['Afspraken met je inplannen', 'Je ziet op Home wanneer en met wie'],
  ['Antwoorden bij een workout', 'Een kort bericht bij een workout die je deelt'],
] as const;

const nameOf = (trainer: Trainer) => trainer.name ?? 'Je Personal Trainer';

/** Linking with a personal trainer: what they will see, then the QR code they scan. */
export default function LinkTrainerScreen() {
  const { session } = useAuth();
  const { refresh: refreshTrainers } = useTrainers();
  const { todos, refresh: refreshForms } = useForms();
  const [trainers, setTrainers] = useState<Trainer[] | null>(null);
  const [code, setCode] = useState<LinkCode | null>(null);
  const [linked, setLinked] = useState<Trainer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setTrainers(await fetchTrainers());
    } catch (e) {
      setError(errorText(e, 'Je koppelingen konden niet geladen worden.'));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // While the code is on screen, look for a link that wasn't there before.
  useEffect(() => {
    if (!code || !trainers || linked) return;
    const known = new Set(trainers.map((t) => t.trainer_id + t.linked_at));
    let active = true;
    const timer = setInterval(async () => {
      // A check that fails is tried again three seconds later.
      const now = await fetchTrainers().catch(() => null);
      const added = now?.find((t) => !known.has(t.trainer_id + t.linked_at));
      if (!active || !now || !added) return;
      setTrainers(now);
      setLinked(added);
      refreshTrainers();
      // The trainer's to-dos are on Home right away.
      refreshForms();
      if (Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, CHECK_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [code, trainers, linked, refreshForms, refreshTrainers]);

  async function showCode() {
    setBusy(true);
    setError(null);
    try {
      // Know the current links first, or a new one can't be recognised.
      if (!trainers) setTrainers(await fetchTrainers());
      setCode(await createLinkCode());
    } catch (e) {
      setError(errorText(e, 'Je QR-code kon niet gemaakt worden. Probeer het opnieuw.'));
    }
    setBusy(false);
  }

  function confirmUnlink(trainer: Trainer, userId: string) {
    openActionSheet({
      icon: Link2Off,
      title: `Koppeling met ${nameOf(trainer)} stoppen?`,
      body: 'Je Personal Trainer ziet je gegevens en workouts dan niet meer. De schema’s die je kreeg, blijven staan.',
      actions: [
        {
          label: 'Koppeling stoppen',
          variant: 'danger',
          onPress: async () => {
            setError(null);
            try {
              await unlink(trainer.trainer_id, userId);
              setTrainers((now) => now && now.filter((t) => t.trainer_id !== trainer.trainer_id));
              refreshTrainers();
              refreshForms();
            } catch {
              setError('De koppeling kon niet gestopt worden. Probeer het opnieuw.');
            }
          },
        },
      ],
      cancel: 'Gekoppeld blijven',
    });
  }

  if (!session) return null;

  if (linked) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.centered}>
          <StatusHero
            icon={UserCheck}
            title="Gekoppeld!"
            body={`${nameOf(linked)} kan je workouts nu volgen en je schema’s sturen. Je kan de koppeling altijd stoppen in je profiel.`}
            hint={todos?.length ? 'Je Personal Trainer wil je graag wat beter leren kennen. Je to-do’s staan ook op Home.' : undefined}
          />
        </ScrollView>
        <View style={styles.footer}>
          {todos?.length ? (
            <>
              <PrimaryButton
                label={`Vul ${FORMS[todos[0]].inText} in`}
                onPress={() => router.replace({ pathname: '/form/[form]', params: { form: todos[0] } })}
              />
              <PrimaryButton label="Later" variant="plain" onPress={() => router.back()} />
            </>
          ) : (
            <PrimaryButton label="Klaar" onPress={() => router.back()} />
          )}
        </View>
      </SafeAreaView>
    );
  }

  if (code) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.content}>
          <CodeCard key={code.code} code={code} onRenew={showCode} renewing={busy} />
          {error && <FieldMessage text={error} />}
          <View style={styles.steps}>
            {STEPS.map((step, i) => (
              <View key={step} style={styles.step} accessible>
                <Text style={styles.stepNumber}>{i + 1}</Text>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {!trainers?.length ? (
          <View style={styles.intro}>
            <Text style={styles.title} accessibilityRole="header">
              Train samen met je Personal Trainer
            </Text>
            <Text style={styles.body}>
              Je Personal Trainer scant je QR-code en kan daarna je workouts volgen en je schema’s sturen.
            </Text>
          </View>
        ) : (
          <ListSection title="Gekoppeld">
            {trainers.map((trainer) => (
              <ListRow
                key={trainer.trainer_id}
                label={nameOf(trainer)}
                detail={`Sinds ${shortDate(new Date(trainer.linked_at))}`}
                leading={<Avatar uri={trainer.avatar_url} name={nameOf(trainer)} seed={trainer.trainer_id} size={40} />}
                trailing={<Text style={styles.stop}>Stoppen</Text>}
                accessibilityHint="Vraagt of je de koppeling wil stoppen"
                onPress={() => confirmUnlink(trainer, session.user.id)}
              />
            ))}
          </ListSection>
        )}

        <ListSection title="Dit ziet je Personal Trainer">
          {SHARED.map(([label, detail]) => (
            <ListRow key={label} label={label} detail={detail} />
          ))}
        </ListSection>
        <ListSection
          title="Dit kan je Personal Trainer doen"
          footer="Je Personal Trainer kan je workouts en gegevens niet aanpassen. Je kan de koppeling altijd stoppen."
        >
          {ALLOWED.map(([label, detail]) => (
            <ListRow key={label} label={label} detail={detail} />
          ))}
        </ListSection>
      </ScrollView>
      <View style={styles.footer}>
        {error && <FieldMessage text={error} />}
        {/* Linked already: this is only for a second one, so it doesn't ask for attention. */}
        <PrimaryButton
          label={trainers?.length ? 'Nog een Personal Trainer koppelen' : 'Toon mijn QR-code'}
          variant={trainers?.length ? 'secondary' : 'primary'}
          onPress={showCode}
          loading={busy}
        />
      </View>
    </SafeAreaView>
  );
}

/** The QR code on a card, with the time it still works. */
function CodeCard({ code, onRenew, renewing }: { code: LinkCode; onRenew: () => void; renewing: boolean }) {
  const { width } = useWindowDimensions();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const left = Math.max(0, Math.round((Date.parse(code.expires_at) - now) / 1000));
  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  const size = Math.min(width - (layout.screenMargin + space[4] + space[6]) * 2, QR_MAX);

  return (
    <View style={styles.codeCard}>
      {left > 0 ? (
        <>
          <QrCode text={qrText(code.code)} size={size} label="QR-code om te koppelen met je Personal Trainer" />
          <View style={styles.codeText}>
            <Text style={styles.caption}>Of geef deze code door</Text>
            <Text style={styles.code} accessibilityLabel={code.code.split('').join(' ')} selectable>
              {readableCode(code.code)}
            </Text>
            <Text style={styles.caption}>Nog {time} geldig, en maar één keer te gebruiken</Text>
          </View>
        </>
      ) : (
        <>
          <Text style={styles.title}>Deze code is verlopen</Text>
          <Text style={styles.body}>Zo kan niemand je code later nog gebruiken.</Text>
          <View style={styles.renew}>
            <PrimaryButton label="Nieuwe QR-code" onPress={onRenew} loading={renewing} />
          </View>
        </>
      )}
    </View>
  );
}

const QR_MAX = 300;

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  centered: { flexGrow: 1, justifyContent: 'center', padding: layout.screenMargin },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
  intro: { gap: space[2] },
  title: { ...typography.title, color: colors.textPrimary, textAlign: 'center' },
  body: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  codeCard: { ...surfaces.card, alignItems: 'center', gap: space[4], padding: space[6] },
  codeText: { alignItems: 'center', gap: space[1] },
  code: { ...typography.display, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  caption: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
  stop: { ...typography.labelLg, color: colors.textPrimary },
  renew: { alignSelf: 'stretch' },
  steps: { gap: space[4], paddingHorizontal: space[2] },
  step: { flexDirection: 'row', gap: space[3] },
  stepNumber: { ...typography.headline, width: space[4], color: colors.brandPrimary, textAlign: 'center' },
  stepText: { ...typography.body, flex: 1, color: colors.textSecondary },
});
