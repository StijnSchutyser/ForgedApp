import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ListRow, ListSection } from '../../../../components/List';
import PrimaryButton from '../../../../components/PrimaryButton';
import TextField, { FieldMessage } from '../../../../components/TextField';
import { colors, layout, space, typography } from '../../../../design-system/theme';
import { errorText } from '../../../../lib/errors';
import ClientMissing from '../../../../pro/ClientMissing';
import { useClient, useClients } from '../../../../pro/ClientsProvider';
import type { ClientDetails } from '../../../../pro/types';
import { painOf, remarksOf } from '../../../../progress/feel';
import { sendReply } from '../../../../replies/repliesApi';
import { REPLY_MAX } from '../../../../replies/types';
import { dateText } from '../../../../workouts/format';
import type { Workout } from '../../../../workouts/types';

/** For a trainer: writes something back on a workout of a client, with what the client said in view. */
export default function ReplyScreen() {
  const { id, workoutId } = useLocalSearchParams<{ id: string; workoutId: string }>();
  const { client, failed, refresh } = useClient(id);

  if (!client) return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;
  const workout = client.workouts.find((w) => w.id === workoutId);
  if (!workout) {
    return (
      <View style={styles.safe}>
        <Text style={styles.missing}>Deze workout is niet gevonden.</Text>
      </View>
    );
  }
  return <Editor clientId={id} client={client} workout={workout} />;
}

function Editor({ clientId, client, workout }: { clientId: string; client: ClientDetails; workout: Workout }) {
  const { loadDetails } = useClients();
  const reply = client.replies?.find((r) => r.workout_id === workout.id);
  const name = client.profile.first_name ?? 'je klant';
  const [message, setMessage] = useState(reply?.message ?? '');
  const [busy, setBusy] = useState<'send' | 'delete' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const said = [
    ...painOf([workout]).map(({ text }) => ({ text, about: 'Pijn of ongemak' })),
    ...remarksOf([workout]).map(({ text }) => ({ text, about: 'Opmerking voor jou' })),
  ];

  async function send(kind: 'send' | 'delete') {
    setBusy(kind);
    setError(null);
    try {
      await sendReply(clientId, workout.id, kind === 'send' ? message : '');
    } catch (e) {
      setError(errorText(e, 'Je antwoord kon niet verstuurd worden. Probeer het opnieuw.'));
      setBusy(null);
      return;
    }
    // The workout behind this page shows the reply.
    await loadDetails(clientId).catch(() => {});
    router.back();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: `Antwoord aan ${name}` }} />
      <ScrollView
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <ListSection title={`${workout.name}, ${dateText(new Date(workout.started_at))}`}>
          {said.length > 0 ? (
            said.map(({ text, about }) => <ListRow key={about} label={text} detail={about} />)
          ) : (
            <ListRow label="Geen pijn of opmerking doorgegeven" disabled />
          )}
        </ListSection>
        <TextField
          label="Jouw antwoord"
          hint={`${name === 'je klant' ? 'Je klant' : name} leest dit bij de workout.`}
          value={message}
          onChangeText={setMessage}
          maxLength={REPLY_MAX}
          autoCapitalize="sentences"
          multiline
          numberOfLines={4}
        />
      </ScrollView>
      <View style={styles.footer}>
        {error && <FieldMessage text={error} />}
        <PrimaryButton
          label={reply ? 'Antwoord opslaan' : 'Antwoord sturen'}
          onPress={() => send('send')}
          loading={busy === 'send'}
          disabled={!message.trim() || busy === 'delete'}
        />
        {reply && (
          <PrimaryButton
            label="Antwoord verwijderen"
            variant="destructive"
            onPress={() => send('delete')}
            loading={busy === 'delete'}
            disabled={busy === 'send'}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
