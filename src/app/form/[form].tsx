import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ClipboardCheck, CloudOff, UserPlus } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../auth/AuthProvider';
import EmptyState from '../../components/EmptyState';
import PrimaryButton from '../../components/PrimaryButton';
import StatusHero from '../../components/StatusHero';
import { colors, layout, space, typography } from '../../design-system/theme';
import FormAnswers from '../../forms/FormAnswers';
import FormFill from '../../forms/FormFill';
import { trainerNames, useForms } from '../../forms/FormsProvider';
import { FORMS, isFormKey, type Answers, type FormKey } from '../../forms/questions';
import { ageText, displayName, heightText, weightText } from '../../profile/format';
import { useProfile } from '../../profile/ProfileProvider';
import type { Profile } from '../../profile/types';
import { dateText } from '../../workouts/format';

/** What the profile already knows doesn't have to be typed again. */
function knownAnswers(form: FormKey, profile: Profile): Answers {
  if (form !== 'intake') return {};
  return {
    name: displayName(profile, ''),
    age: profile.age === null ? '' : ageText(profile),
    height: profile.height_cm === null ? '' : heightText(profile),
    weight: profile.weight_kg === null ? '' : weightText(profile),
  };
}

/** For the client: fill in a form for their trainer, or look at it once it is sent. */
export default function FormScreen() {
  const { form: key } = useLocalSearchParams<{ form: string }>();
  // A new form starts from scratch, also when it opens from the end of another one.
  return isFormKey(key) ? <FormPage key={key} formKey={key} /> : null;
}

function FormPage({ formKey }: { formKey: FormKey }) {
  const form = FORMS[formKey];
  const { session } = useAuth();
  const { profile } = useProfile();
  const { trainers, forms, todos, failed, refresh } = useForms();
  const [editing, setEditing] = useState(false);
  const [justSent, setJustSent] = useState(false);

  const title = <Stack.Screen options={{ title: form.title }} />;

  if (!session || !profile || !forms || !trainers) {
    return (
      <>
        {title}
        {failed ? (
          <EmptyState
            icon={CloudOff}
            title="Het formulier kon niet geladen worden"
            body="Controleer je internetverbinding en probeer het opnieuw."
            action={{ label: 'Opnieuw proberen', onPress: refresh }}
          />
        ) : (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.textPrimary} />
          </View>
        )}
      </>
    );
  }

  const submitted = forms.find((f) => f.form === formKey);
  const trainer = trainerNames(trainers);

  if (trainers.length === 0 && !submitted) {
    return (
      <>
        {title}
        <EmptyState
          icon={UserPlus}
          title="Koppel eerst met je Personal Trainer"
          body="Dit formulier is voor je Personal Trainer. Zodra jullie gekoppeld zijn, kan je het invullen."
          action={{ label: 'Koppelen met je Personal Trainer', onPress: () => router.replace('/link-trainer') }}
        />
      </>
    );
  }

  if (!submitted || editing) {
    return (
      <>
        {title}
        <FormFill
          form={form}
          userId={session.user.id}
          initial={submitted?.answers ?? knownAnswers(formKey, profile)}
          trainer={trainer}
          onSent={() => {
            setJustSent(true);
            setEditing(false);
          }}
        />
      </>
    );
  }

  const next = justSent ? todos?.find((todo) => todo !== formKey) : undefined;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      {title}
      <ScrollView contentContainerStyle={styles.content}>
        {justSent && formKey === 'intake' ? (
          <StatusHero icon={ClipboardCheck} title="Verstuurd" body={`Bedankt! ${sentence(trainer)} kan je antwoorden nu bekijken.`} />
        ) : (
          <Text style={styles.sent}>
            {justSent
              ? `Verstuurd. ${sentence(trainer)} kan je antwoorden nu bekijken.`
              : `Verstuurd op ${dateText(new Date(submitted.submitted_at))}`}
          </Text>
        )}
        <FormAnswers submitted={submitted} age={profile.age} />
      </ScrollView>
      <View style={styles.footer}>
        {next ? (
          <>
            <PrimaryButton
              label={`Verder met ${FORMS[next].inText}`}
              onPress={() => router.replace({ pathname: '/form/[form]', params: { form: next } })}
            />
            <PrimaryButton label="Later" variant="plain" onPress={() => router.back()} />
          </>
        ) : justSent ? (
          <PrimaryButton label="Klaar" onPress={() => router.back()} />
        ) : (
          <PrimaryButton label="Antwoorden aanpassen" variant="secondary" onPress={() => setEditing(true)} />
        )}
      </View>
    </SafeAreaView>
  );
}

/** "je trainer" at the start of a sentence. */
const sentence = (text: string) => text[0].toUpperCase() + text.slice(1);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  sent: { ...typography.body, color: colors.textSecondary },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
