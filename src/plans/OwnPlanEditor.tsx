import { Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../auth/AuthProvider';
import { colors, space, typography } from '../design-system/theme';
import { NOT_NOW } from '../lib/errors';
import { isDatabaseBehind } from '../lib/supabase';
import PlanEditor from './PlanEditor';
import { useFirstPlan } from './PlanGuide';
import { deletePlan, savePlan } from './plansApi';
import { usePlans } from './PlansProvider';
import { ownTagsIn } from './tags';
import type { PlanInput } from './types';

type Props = {
  /** Leave out to make a new plan. */
  id?: string;
  onSaved: () => void;
  onDeleted?: () => void;
};

/** Makes or changes one of the user's own plans. The plans have to be loaded. */
export default function OwnPlanEditor({ id, onSaved, onDeleted }: Props) {
  const { plans, refresh } = usePlans();
  const { session } = useAuth();
  const { isFirst, finish } = useFirstPlan(session?.user.id ?? null, plans);
  // The plan as it was when the screen opened; undefined for a new one.
  const [plan] = useState(() => plans?.find((p) => p.id === id));

  async function run(action: Promise<void>, failure: string) {
    try {
      await action;
    } catch (e) {
      throw new Error(isDatabaseBehind(e) ? NOT_NOW : failure);
    }
    await refresh();
  }

  async function save(input: PlanInput) {
    await run(savePlan(input, plan?.id), 'Je schema kon niet opgeslagen worden. Probeer het opnieuw.');
    finish();
  }

  return (
    <>
      <Stack.Screen options={{ title: id ? 'Schema bewerken' : 'Nieuw schema' }} />
      {id && !plan ? (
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
          onGuideEnd={!id && isFirst ? finish : undefined}
          onDone={(kind) => (kind === 'delete' && onDeleted ? onDeleted() : onSaved())}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceCanvas },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
