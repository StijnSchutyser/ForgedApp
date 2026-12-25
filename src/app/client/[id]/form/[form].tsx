import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout, space, typography } from '../../../../design-system/theme';
import FormAnswers from '../../../../forms/FormAnswers';
import { FORMS, isFormKey } from '../../../../forms/questions';
import ClientMissing from '../../../../pro/ClientMissing';
import { useClient } from '../../../../pro/ClientsProvider';
import { displayName } from '../../../../profile/format';
import { dateText } from '../../../../workouts/format';

/** The answers of a client on the PAR-Q or the intake form, to read only. */
export default function ClientFormScreen() {
  const { id, form } = useLocalSearchParams<{ id: string; form: string }>();
  const { client, failed, refresh } = useClient(id);

  if (!client) return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;
  const submitted = client.forms?.find((f) => f.form === form);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: isFormKey(form) ? FORMS[form].title : '' }} />
      <ScrollView contentContainerStyle={styles.content}>
        {submitted ? (
          <>
            <Text style={styles.sent}>
              {displayName(client.profile, 'Je klant')} vulde dit in op {dateText(new Date(submitted.submitted_at))}
            </Text>
            <FormAnswers submitted={submitted} age={client.profile.age} forTrainer />
          </>
        ) : (
          <Text style={styles.missing}>Je klant heeft dit formulier nog niet ingevuld.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  sent: { ...typography.body, color: colors.textSecondary },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
