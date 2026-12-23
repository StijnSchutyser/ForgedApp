import { router, Stack, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { PencilOff, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { openActionSheet } from '../../components/ActionSheet';
import IconTile from '../../components/IconTile';
import Linked from '../../components/Linked';
import { ListRow, ListSection } from '../../components/List';
import PrimaryButton from '../../components/PrimaryButton';
import SectionHeading from '../../components/SectionHeading';
import TextField, { FieldMessage } from '../../components/TextField';
import { Icon } from '../../design-system/Icon';
import { colors, icon, layout, space, typography } from '../../design-system/theme';
import { useExercisePicker } from '../../exercises/ExercisePickerProvider';
import { exerciseName, findExercise } from '../../exercises/library';
import BlockFrame from '../../plans/BlockFrame';
import { blockName, groupBlocks, linkToBlock, tidyBlocks, unlinkBlock } from '../../plans/blocks';
import { RestPicker, type Partner } from '../../plans/ExerciseOptions';
import { deletePlan, savePlan } from '../../plans/plansApi';
import PlanExerciseRow, { SetsField } from '../../plans/PlanExerciseRow';
import { usePlans } from '../../plans/PlansProvider';
import TagPicker from '../../plans/TagPicker';
import { STANDARD_TAGS, suggestTags } from '../../plans/tags';
import { tidyTarget, withSets } from '../../plans/targets';
import { DESCRIPTION_MAX, exercisesInPart, NAME_MAX, PLAN_PARTS, withPart, type PlanExercise } from '../../plans/types';

/** An exercise is in a part only once. */
const isSame = (a: PlanExercise, b: PlanExercise) => a.part === b.part && a.exercise_id === b.exercise_id;

/** An exercise that joins a superset or circuit gets its rounds and rest. */
const sameRounds = (first: PlanExercise, added: PlanExercise): PlanExercise => ({
  ...added,
  ...withSets(added, first.sets),
  rest_seconds: first.rest_seconds,
});

/** The exercises as text, part by part, to see whether anything changed. */
function fingerprint(exercises: PlanExercise[]) {
  return PLAN_PARTS.flatMap((part) => exercisesInPart(exercises, part.key))
    .map((e) => JSON.stringify([e.part, e.exercise_id, e.block, Object.values(tidyTarget(e))]))
    .join('|');
}

/** Make a plan (/plan/new) or change an existing one (/plan/<id>). */
export default function PlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { plans, refresh } = usePlans();
  // The plan as it was when the screen opened; undefined for a new one.
  const [plan] = useState(() => plans?.find((p) => p.id === id));

  const [name, setName] = useState(plan?.name ?? '');
  const [description, setDescription] = useState(plan?.description ?? '');
  const [tags, setTags] = useState<string[]>(plan?.tags ?? []);
  const [exercises, setExercises] = useState<PlanExercise[]>(plan?.exercises ?? []);
  const pickExercises = useExercisePicker();
  const [busy, setBusy] = useState<'save' | 'delete' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const changed =
    name !== (plan?.name ?? '') ||
    description !== (plan?.description ?? '') ||
    tags.join('\n') !== (plan?.tags ?? []).join('\n') ||
    fingerprint(exercises) !== fingerprint(plan?.exercises ?? []);

  // Catches the back button, swiping back and Android's back gesture.
  const allowLeaving = usePreventRemove(changed && !done, ({ repeat }) => {
    openActionSheet({
      icon: PencilOff,
      title: 'Wijzigingen weggooien?',
      body: 'Je schema is nog niet opgeslagen.',
      actions: [
        {
          label: 'Wijzigingen weggooien',
          variant: 'danger',
          onPress: () => {
            setDone(true);
            repeat();
          },
        },
      ],
      cancel: 'Verder bewerken',
    });
  });

  async function run(kind: 'save' | 'delete', action: () => Promise<void>, failure: string) {
    setBusy(kind);
    setError(null);
    try {
      await action();
    } catch {
      setError(failure);
      setBusy(null);
      return;
    }
    await refresh();
    setDone(true);
    allowLeaving();
    router.back();
  }

  function save() {
    const input = { name: name.trim(), description: description.trim() || null, tags, exercises };
    run('save', () => savePlan(input, plan?.id), 'Je schema kon niet opgeslagen worden. Probeer het opnieuw.');
  }

  function confirmDelete(planId: string) {
    openActionSheet({
      icon: Trash2,
      title: 'Schema verwijderen?',
      body: `"${plan?.name}" wordt definitief verwijderd.`,
      actions: [
        {
          label: 'Schema verwijderen',
          variant: 'danger',
          onPress: () =>
            run('delete', () => deletePlan(planId), 'Je schema kon niet verwijderd worden. Probeer het opnieuw.'),
        },
      ],
      cancel: 'Bewaren',
    });
  }

  /** The exercises in the same part that can still join this one, or its block. */
  function partnersOf(exercise: PlanExercise): Partner[] {
    return exercisesInPart(exercises, exercise.part)
      .filter((e) => !e.block && !isSame(e, exercise))
      .map((partner) => ({
        key: partner.exercise_id,
        name: exerciseName(partner.exercise_id),
        onLink: () =>
          setExercises(linkToBlock(exercises, exercises.indexOf(exercise), exercises.indexOf(partner), sameRounds)),
      }));
  }

  function exerciseRow(exercise: PlanExercise) {
    return (
      <PlanExerciseRow
        key={exercise.exercise_id}
        exercise={exercise}
        onChange={(next) => setExercises((current) => current.map((e) => (isSame(e, exercise) ? next : e)))}
        onRemove={() => setExercises((current) => tidyBlocks(current.filter((e) => !isSame(e, exercise))))}
        partners={exercise.block ? [] : partnersOf(exercise)}
      />
    );
  }

  const missing = id !== 'new' && !plan;
  const standard: readonly string[] = STANDARD_TAGS;
  const ownTags = (plans ?? []).flatMap((p) => p.tags).filter((tag) => !standard.includes(tag));

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: id === 'new' ? 'Nieuw schema' : 'Schema bewerken' }} />
      {missing ? (
        <Text style={styles.missing}>Dit schema bestaat niet meer.</Text>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.content}
            automaticallyAdjustKeyboardInsets
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            <View style={styles.fields}>
              <TextField
                label="Naam"
                placeholder="Bijvoorbeeld Push of Full body A"
                value={name}
                onChangeText={setName}
                maxLength={NAME_MAX}
                autoCapitalize="sentences"
                returnKeyType="done"
              />
              <TextField
                label="Beschrijving (optioneel)"
                placeholder="Waar werk je aan?"
                value={description}
                onChangeText={setDescription}
                maxLength={DESCRIPTION_MAX}
                autoCapitalize="sentences"
                multiline
              />
            </View>

            <View style={styles.section}>
              <SectionHeading>Onderdelen</SectionHeading>
              <Linked>
                {PLAN_PARTS.map((part) => {
                  const chosen = exercisesInPart(exercises, part.key);
                  return (
                    <ListSection key={part.key}>
                      <ListRow
                        label={part.label}
                        leading={<IconTile icon={part.icon} tone={chosen.length > 0 ? 'ember' : 'neutral'} />}
                        trailing={<Icon icon={Plus} size={icon.sizeInline} color={colors.brandPrimary} />}
                        accessibilityHint="Oefeningen toevoegen"
                        onPress={() =>
                          pickExercises({
                            part: part.key,
                            selected: chosen.map((e) => e.exercise_id),
                            onDone: (ids) => setExercises((current) => withPart(current, part.key, ids)),
                          })
                        }
                      />
                      {groupBlocks(chosen).map((group) => {
                        const { block, sets, rest_seconds, exercise_id } = group[0].item;
                        const rows = group.map(({ item }) => exerciseRow(item));
                        if (!block) return rows[0];
                        const share = (change: (e: PlanExercise) => PlanExercise) =>
                          setExercises((current) => current.map((e) => (e.block === block ? change(e) : e)));
                        return (
                          <BlockFrame
                            key={exercise_id}
                            size={group.length}
                            partners={partnersOf(group[0].item)}
                            onUnlink={() => setExercises((current) => unlinkBlock(current, block))}
                          >
                            <View style={styles.block}>
                              <SetsField
                                name={blockName(group.length)}
                                label="Rondes"
                                value={sets}
                                onChange={(rounds) => share((e) => ({ ...e, ...withSets(e, rounds) }))}
                              />
                              <Text style={styles.caption}>Rust na elke ronde</Text>
                              <RestPicker
                                name={blockName(group.length)}
                                value={rest_seconds}
                                onChange={(rest) => share((e) => ({ ...e, rest_seconds: rest }))}
                              />
                            </View>
                            {rows}
                          </BlockFrame>
                        );
                      })}
                    </ListSection>
                  );
                })}
              </Linked>
              <Text style={styles.footnote}>Vul alleen de onderdelen in die je nodig hebt.</Text>
            </View>

            <View style={styles.section}>
              <SectionHeading>Tags</SectionHeading>
              <TagPicker
                value={tags}
                onChange={setTags}
                suggested={suggestTags(
                  name,
                  description,
                  exercises.map((e) => ({ part: e.part, area: findExercise(e.exercise_id)?.area })),
                )}
                ownTags={ownTags}
              />
            </View>

            {plan && (
              <PrimaryButton
                label="Schema verwijderen"
                variant="destructive"
                onPress={() => confirmDelete(plan.id)}
                loading={busy === 'delete'}
                disabled={busy === 'save'}
              />
            )}
          </ScrollView>

          <View style={styles.footer}>
            {error && <FieldMessage text={error} />}
            <PrimaryButton
              label="Schema opslaan"
              onPress={save}
              loading={busy === 'save'}
              disabled={!name.trim() || busy === 'delete'}
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  fields: { gap: space[4] },
  section: { gap: space[3] },
  block: { gap: space[2], paddingHorizontal: space[4], paddingBottom: space[2] },
  caption: { ...typography.label, color: colors.textSecondary },
  footnote: { ...typography.caption, color: colors.textMuted, paddingHorizontal: space[4] },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
