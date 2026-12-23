import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, ListRow, ListSection } from '../../../../components/List';
import { colors, layout, space, typography } from '../../../../design-system/theme';
import { amountUnit } from '../../../../exercises/amount';
import { exerciseName } from '../../../../exercises/library';
import { blockName } from '../../../../plans/blocks';
import { optionsText, restText, targetText } from '../../../../plans/targets';
import { exercisesInPart, PLAN_PARTS, type PlanExercise } from '../../../../plans/types';
import ClientMissing from '../../../../pro/ClientMissing';
import { useClient } from '../../../../pro/ClientsProvider';

/** The quieter line of an exercise: its block, options and note. */
function detailText(exercise: PlanExercise, all: PlanExercise[]) {
  const size = all.filter((e) => e.block === exercise.block).length;
  return [
    exercise.block && `${blockName(size)}, rust ${restText(exercise.rest_seconds)} na elke ronde`,
    optionsText(exercise, !!exercise.block),
    exercise.note,
  ]
    .filter(Boolean)
    .join(' · ');
}

/** A plan of a client, to read only. */
export default function ClientPlanScreen() {
  const { id, planId } = useLocalSearchParams<{ id: string; planId: string }>();
  const { client, failed, refresh } = useClient(id);

  if (!client) return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;
  const plan = client.plans.find((p) => p.id === planId);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: plan?.name ?? 'Schema' }} />
      <ScrollView contentContainerStyle={styles.content}>
        {!plan && <Text style={styles.missing}>Dit schema bestaat niet meer.</Text>}
        {!!plan?.description && <Text style={styles.description}>{plan.description}</Text>}
        {!!plan?.tags.length && (
          <View style={styles.tags}>
            {plan.tags.map((tag) => (
              <Badge key={tag} label={tag} />
            ))}
          </View>
        )}
        {plan?.exercises.length === 0 && <Text style={styles.missing}>Er staan nog geen oefeningen in dit schema.</Text>}
        {PLAN_PARTS.map((part) => {
          const exercises = exercisesInPart(plan?.exercises ?? [], part.key);
          if (exercises.length === 0) return null;
          return (
            <ListSection key={part.key} title={part.label}>
              {exercises.map((exercise) => (
                <ListRow
                  key={exercise.exercise_id}
                  label={exerciseName(exercise.exercise_id)}
                  value={targetText(exercise, amountUnit(exercise.exercise_id))}
                  detail={detailText(exercise, exercises)}
                />
              ))}
            </ListSection>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  description: { ...typography.body, color: colors.textSecondary },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
