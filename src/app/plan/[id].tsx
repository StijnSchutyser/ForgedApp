import { router, Stack, useLocalSearchParams } from 'expo-router';
import { CloudOff } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import EmptyState from '../../components/EmptyState';
import { colors, space, typography } from '../../design-system/theme';
import { DATABASE_BEHIND, isDatabaseBehind } from '../../lib/supabase';
import PlanEditor from '../../plans/PlanEditor';
import { deletePlan, savePlan } from '../../plans/plansApi';
import { usePlans } from '../../plans/PlansProvider';
import { ownTagsIn } from '../../plans/tags';
import type { PlanInput } from '../../plans/types';

/** Make a plan (/plan/new) or change an existing one (/plan/<id>). */
export default function PlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { plans, failed, refresh } = usePlans();

  // A notification can open the app right here, before the plans are loaded.
  if (id !== 'new' && !plans) {
    return failed ? (
      <EmptyState
        icon={CloudOff}
        title="Je schema kon niet geladen worden"
        body="Controleer je internetverbinding en probeer het opnieuw."
        action={{ label: 'Opnieuw proberen', onPress: refresh }}
      />
    ) : (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.textPrimary} />
      </View>
    );
  }
  return <OwnPlan id={id} />;
}

function OwnPlan({ id }: { id: string }) {
  const { plans, refresh } = usePlans();
  // The plan as it was when the screen opened; undefined for a new one.
  const [plan] = useState(() => plans?.find((p) => p.id === id));

  async function run(action: Promise<void>, failure: string) {
    try {
      await action;
    } catch (e) {
      throw new Error(isDatabaseBehind(e) ? DATABASE_BEHIND : failure);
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
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCanvas },
  screen: { flex: 1, backgroundColor: colors.surfaceCanvas },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
