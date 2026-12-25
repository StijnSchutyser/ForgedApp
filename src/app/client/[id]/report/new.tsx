import { router, Stack, useLocalSearchParams } from 'expo-router';
import { EyeOff } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ListRow, ListSection } from '../../../../components/List';
import PrimaryButton from '../../../../components/PrimaryButton';
import SectionHeading from '../../../../components/SectionHeading';
import TextField, { FieldMessage } from '../../../../components/TextField';
import { Icon } from '../../../../design-system/Icon';
import { colors, icon, layout, space, surfaces, typography } from '../../../../design-system/theme';
import { errorText } from '../../../../lib/errors';
import ClientMissing from '../../../../pro/ClientMissing';
import { useClient } from '../../../../pro/ClientsProvider';
import { useProfile } from '../../../../profile/ProfileProvider';
import AgainstPicker from '../../../../progress/AgainstPicker';
import { comparisons, firstChoice, type Against } from '../../../../progress/compare';
import { feelOf, inPeriod, painOf, remarksOf, type Mention } from '../../../../progress/feel';
import PeriodTable from '../../../../progress/PeriodTable';
import { headline } from '../../../../progress/text';
import TooEarly from '../../../../progress/TooEarly';
import FeelSection from '../../../../reports/FeelSection';
import { sendReport } from '../../../../reports/reportsApi';
import { MESSAGE_MAX } from '../../../../reports/types';
import { shortDate } from '../../../../workouts/format';

/** A report for a client: the numbers are filled in already, the trainer adds a message and sends it. */
export default function NewReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { client, failed, refresh } = useClient(id);
  const { profile } = useProfile();
  const [chosen, setChosen] = useState<Against>();
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const options = useMemo(() => comparisons(client?.workouts ?? []), [client?.workouts]);

  if (!client) return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;

  const name = client.profile.first_name ?? 'je klant';
  const comparison = options.find((c) => c.against === chosen) ?? firstChoice(options);
  if (!comparison) {
    return (
      <>
        <Stack.Screen options={{ title: `Rapport voor ${name}` }} />
        <TooEarly workouts={client.workouts} />
      </>
    );
  }

  const recent = inPeriod(client.workouts, comparison.now);
  const pain = painOf(recent);
  const remarks = remarksOf(recent);
  const feel = feelOf(recent);
  const { exercises, against } = comparison;

  async function send() {
    if (!comparison) return;
    setSending(true);
    setError(null);
    try {
      const reportId = await sendReport(id, message, { comparison, feel });
      router.replace({ pathname: '/client/[id]/report/[reportId]', params: { id, reportId } });
    } catch (e) {
      setError(errorText(e, 'Het rapport kon niet verstuurd worden. Probeer het opnieuw.'));
      setSending(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: `Rapport voor ${name}` }} />
      <ScrollView
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        // What changes while sending would get lost.
        pointerEvents={sending ? 'none' : 'auto'}
      >
        <AgainstPicker options={options} value={against} onChange={setChosen} />

        {(pain.length > 0 || remarks.length > 0) && (
          <View style={styles.card}>
            <View>
              <View style={styles.privateHead}>
                <Icon icon={EyeOff} size={icon.sizeInline} color={colors.info} />
                <Text style={styles.cardTitle} accessibilityRole="header">
                  Enkel voor jou
                </Text>
              </View>
              <Text style={styles.caption}>Uit de laatste 4 weken. Dit komt niet in het rapport.</Text>
            </View>
            <Mentions title={pain.length === 1 ? '1 keer pijn gemeld' : `${pain.length} keer pijn gemeld`} mentions={pain} />
            <Mentions title={remarks.length === 1 ? '1 opmerking voor jou' : `${remarks.length} opmerkingen voor jou`} mentions={remarks} />
          </View>
        )}

        <View style={styles.section}>
          <SectionHeading>In het rapport</SectionHeading>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{headline(comparison)}</Text>
            <PeriodTable comparison={comparison} units={profile?.unit_system ?? 'metric'} />
          </View>
          {exercises.length > 0 && (
            <ListSection>
              <ListRow
                label="Per oefening"
                detail={`${exercises.length} ${exercises.length === 1 ? 'oefening' : 'oefeningen'}, toen en nu`}
                accessibilityHint="Toont de vergelijking per oefening"
                onPress={() => router.push({ pathname: '/client/[id]/compare', params: { id, against } })}
              />
            </ListSection>
          )}
        </View>
        <FeelSection feel={feel} />

        <TextField
          label="Jouw boodschap"
          hint={`Mag je leeg laten. Anders leest ${name} dit bovenaan.`}
          value={message}
          onChangeText={setMessage}
          maxLength={MESSAGE_MAX}
          multiline
          numberOfLines={5}
        />
      </ScrollView>
      <View style={styles.footer}>
        {error && <FieldMessage text={error} />}
        <PrimaryButton label={`Stuur naar ${name}`} onPress={send} loading={sending} />
      </View>
    </SafeAreaView>
  );
}

function Mentions({ title, mentions }: { title: string; mentions: Mention[] }) {
  if (mentions.length === 0) return null;
  return (
    <View style={styles.mentions}>
      <Text style={styles.body}>{title}</Text>
      {mentions.map(({ workoutId, date, text }) => (
        <Text key={workoutId} style={styles.caption}>
          {shortDate(new Date(date))}: {text}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  section: { gap: space[3] },
  card: { ...surfaces.card, padding: space[4], gap: space[3] },
  privateHead: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  cardTitle: { ...typography.headline, color: colors.textPrimary },
  mentions: { gap: space[1] },
  body: { ...typography.body, color: colors.textPrimary },
  caption: { ...typography.label, fontFamily: typography.body.fontFamily, color: colors.textSecondary },
  footer: { paddingHorizontal: layout.screenMargin, paddingVertical: space[3], gap: space[2] },
});
