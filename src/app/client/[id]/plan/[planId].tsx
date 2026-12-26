import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { colors, space, typography } from '../../../../design-system/theme';
import PlanEditor from '../../../../plans/PlanEditor';
import { usePlans } from '../../../../plans/PlansProvider';
import { ownTagsIn } from '../../../../plans/tags';
import ClientMissing from '../../../../pro/ClientMissing';
import { useClient } from '../../../../pro/ClientsProvider';
import { saveClientPlan } from '../../../../pro/proApi';

/**
 * Make a plan for a client (/client/<id>/plan/new, with ?from=<id> to start from one of the trainer's
 * own plans) or change a plan the client has.
 */
export default function ClientPlanScreen() {
  const { id, planId, from } = useLocalSearchParams<{ id: string; planId: string; from?: string }>();
  const { client, fresh, failed, refresh } = useClient(id);
  const { plans: own } = usePlans();

  // Wait for the plan as it is now: starting from an older version would undo the client's changes.
  if (!client || !fresh) return <ClientMissing loading={client !== null && !failed} failed={failed} onRetry={refresh} />;

  const isNew = planId === 'new';
  const plan = isNew ? own?.find((p) => p.id === from) : client.plans.find((p) => p.id === planId);
  const missing = !plan && !(isNew && !from);

  return (
    <>
      <Stack.Screen options={{ title: isNew ? 'Schema sturen' : 'Schema aanpassen' }} />
      {missing ? (
        <View style={styles.screen}>
          <Text style={styles.missing}>Dit schema bestaat niet meer.</Text>
        </View>
      ) : (
        <PlanEditor
          plan={plan}
          forClient
          ownTags={ownTagsIn([...client.plans, ...(own ?? [])])}
          saveLabel={isNew ? 'Schema sturen' : 'Schema opslaan'}
          onSave={(input) => saveClientPlan(id, input, isNew ? undefined : planId)}
          // Past the choice of a plan, back to the client.
          onDone={() => router.dismissTo({ pathname: '/client/[id]', params: { id } })}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceCanvas },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
