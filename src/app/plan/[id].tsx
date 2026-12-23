import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, space, typography } from '../../design-system/theme';
import PlanEditor from '../../plans/PlanEditor';
import { deletePlan, savePlan } from '../../plans/plansApi';
import { usePlans } from '../../plans/PlansProvider';
import { ownTagsIn } from '../../plans/tags';
import type { PlanInput } from '../../plans/types';

/** Make a plan (/plan/new) or change an existing one (/plan/<id>). */
export default function PlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { plans, refresh } = usePlans();
  // The plan as it was when the screen opened; undefined for a new one.
  const [plan] = useState(() => plans?.find((p) => p.id === id));

  async function run(action: Promise<void>, failure: string) {
    try {
      await action;
    } catch {
      throw new Error(failure);
    }
    await refresh();
  }

  const save = (input: PlanInput) =>
    run(savePlan(input, plan?.id), 'Je schema kon niet opgeslagen worden. Probeer het opnieuw.');

  return (
    <>
      <Stack.Screen options={{ title: id === 'new' ? 'Nieuw schema' : 'Schema bewerken' }} />
      {id !== 'new' && !plan ? (
        <View style={styles.screen}>
          <Text style={styles.missing}>Dit schema bestaat niet meer.</Text>
        </View>
      ) : (
        <PlanEditor
          plan={plan}
          ownTags={ownTagsIn(plans ?? [])}
          saveLabel="Schema opslaan"
          onSave={save}
          onDelete={
            plan && (() => run(deletePlan(plan.id), 'Je schema kon niet verwijderd worden. Probeer het opnieuw.'))
          }
          onDone={() => router.back()}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceCanvas },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
