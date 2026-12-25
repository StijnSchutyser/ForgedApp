import { usePreventRemove } from 'expo-router';
import { PencilOff, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { openActionSheet } from '../components/ActionSheet';
import IconTile from '../components/IconTile';
import Linked from '../components/Linked';
import { ListRow, ListSection } from '../components/List';
import PrimaryButton from '../components/PrimaryButton';
import SectionHeading from '../components/SectionHeading';
import TextField, { FieldMessage } from '../components/TextField';
import TextLink from '../components/TextLink';
import { useUndo } from '../components/UndoBar';
import { Icon } from '../design-system/Icon';
import { colors, icon, layout, space, typography } from '../design-system/theme';
import { useExercisePicker } from '../exercises/ExercisePickerProvider';
import { exerciseName, findExercise } from '../exercises/library';
import { errorText } from '../lib/errors';
import BlockFrame from './BlockFrame';
import { blockName, groupBlocks, linkToBlock, putBack, tidyBlocks, unlinkBlock } from './blocks';
import { RestPicker, type Partner } from './ExerciseOptions';
import PartOrder from './PartOrder';
import PlanExerciseRow, { SetsField } from './PlanExerciseRow';
import TagPicker from './TagPicker';
import { suggestTags } from './tags';
import { tidyTarget, withSets } from './targets';
import {
  DESCRIPTION_MAX,
  exercisesInPart,
  moveInPart,
  NAME_MAX,
  PLAN_PARTS,
  withPart,
  type PartKey,
  type Plan,
  type PlanExercise,
  type PlanInput,
} from './types';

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

type Props = {
  /** What to start from: the plan to change, or a plan to copy. Only read when the editor opens. */
  plan?: Plan;
  /** Tags the user made before, to choose again. */
  ownTags: string[];
  saveLabel: string;
  /** Both throw an Error with a message for the user when it fails. */
  onSave: (input: PlanInput) => Promise<void>;
  /** Without it, the plan can't be deleted here. */
  onDelete?: () => Promise<void>;
  /** After saving or deleting: leave the screen. */
  onDone: (kind: 'save' | 'delete') => void;
};

/** The page to make or change a plan, for the user's own plans and those of a trainer's client. */
export default function PlanEditor({ plan: initial, ownTags, saveLabel, onSave, onDelete, onDone }: Props) {
  const [plan] = useState(initial);
  const [name, setName] = useState(plan?.name ?? '');
  const [description, setDescription] = useState(plan?.description ?? '');
  const [tags, setTags] = useState<string[]>(plan?.tags ?? []);
  const [exercises, setExercises] = useState<PlanExercise[]>(plan?.exercises ?? []);
  const pickExercises = useExercisePicker();
  const [busy, setBusy] = useState<'save' | 'delete' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const { offer, bar: undoBar } = useUndo();
  /** The part whose order is being changed. */
  const [ordering, setOrdering] = useState<PartKey | null>(null);
  const [dragging, setDragging] = useState(false);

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
      body: 'Het schema is nog niet opgeslagen.',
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

  async function run(kind: 'save' | 'delete', action: () => Promise<void>) {
    setBusy(kind);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(errorText(e, 'Er ging iets mis. Probeer het opnieuw.'));
      setBusy(null);
      return;
    }
    setDone(true);
    allowLeaving();
    onDone(kind);
  }

  function save() {
    const input = { name: name.trim(), description: description.trim() || null, tags, exercises };
    run('save', () => onSave(input));
  }

  function confirmDelete(action: () => Promise<void>) {
    openActionSheet({
      icon: Trash2,
      title: 'Schema verwijderen?',
      body: `"${plan?.name}" wordt definitief verwijderd.`,
      actions: [
        {
          label: 'Schema verwijderen',
          variant: 'danger',
          onPress: () => run('delete', action),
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

  function removeExercise(exercise: PlanExercise) {
    const before = exercises;
    const index = before.findIndex((e) => isSame(e, exercise));
    setExercises((current) => tidyBlocks(current.filter((e) => !isSame(e, exercise))));
    offer(`${exerciseName(exercise.exercise_id)} verwijderd`, () =>
      setExercises((current) =>
        // Chosen again in the meantime: then it is already back.
        current.some((e) => isSame(e, exercise)) ? current : putBack(before, index, current, isSame),
      ),
    );
  }

  function exerciseRow(exercise: PlanExercise) {
    return (
      <PlanExerciseRow
        key={exercise.exercise_id}
        exercise={exercise}
        onChange={(next) => setExercises((current) => current.map((e) => (isSame(e, exercise) ? next : e)))}
        onRemove={() => removeExercise(exercise)}
        partners={exercise.block ? [] : partnersOf(exercise)}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        scrollEnabled={!dragging}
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
              const groups = groupBlocks(chosen);
              const isOrdering = ordering === part.key && groups.length > 1;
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
                  {groups.length > 1 && (
                    <View style={styles.order}>
                      <TextLink
                        label={isOrdering ? 'Klaar met verplaatsen' : 'Volgorde wijzigen'}
                        accessibilityLabel={`Volgorde van ${part.label} ${isOrdering ? 'klaar' : 'wijzigen'}`}
                        expanded={isOrdering}
                        onPress={() => setOrdering(isOrdering ? null : part.key)}
                      />
                    </View>
                  )}
                  {isOrdering && (
                    <PartOrder
                      rows={groups.map((group) => ({
                        key: group[0].item.exercise_id,
                        name: group.map(({ item }) => exerciseName(item.exercise_id)).join(' + '),
                      }))}
                      onMove={(from, to) => setExercises((current) => moveInPart(current, part.key, from, to))}
                      onDragging={setDragging}
                    />
                  )}
                  {!isOrdering && groups.map((group) => {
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

        {onDelete && (
          <PrimaryButton
            label="Schema verwijderen"
            variant="destructive"
            onPress={() => confirmDelete(onDelete)}
            loading={busy === 'delete'}
            disabled={busy === 'save'}
          />
        )}
      </ScrollView>

      <View style={styles.footer}>
        {error && <FieldMessage text={error} />}
        {undoBar}
        <PrimaryButton
          label={saveLabel}
          onPress={save}
          loading={busy === 'save'}
          disabled={!name.trim() || busy === 'delete'}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  fields: { gap: space[4] },
  section: { gap: space[3] },
  order: { alignItems: 'flex-end', paddingHorizontal: space[4], paddingVertical: space[3] },
  block: { gap: space[2], paddingHorizontal: space[4], paddingBottom: space[2] },
  caption: { ...typography.label, color: colors.textSecondary },
  footnote: { ...typography.caption, color: colors.textMuted, paddingHorizontal: space[4] },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
