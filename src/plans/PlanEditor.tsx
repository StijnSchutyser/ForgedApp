import { Stack, usePreventRemove } from 'expo-router';
import { Archive, ChevronDown, ChevronUp, ClipboardList, Ellipsis, PencilOff, Plus, Trash2, X } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { openActionSheet, SHEET_GONE_MS } from '../components/ActionSheet';
import HeaderIconButton from '../components/HeaderIconButton';
import IconTile from '../components/IconTile';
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
import { blockName, groupBlocks, linkToBlock, type Placed, putBack, tidyBlocks, unlinkBlock } from './blocks';
import { RestPicker, type Partner } from './ExerciseOptions';
import PartOrder from './PartOrder';
import SortableList, { type Sorting } from './SortableList';
import PlanGuide, { GuideOffer, guideStep, type GuideStep } from './PlanGuide';
import PlanExerciseRow, { SetsField } from './PlanExerciseRow';
import TagPicker from './TagPicker';
import { suggestTags } from './tags';
import { tidyRest, tidyTarget, withSets } from './targets';
import {
  DESCRIPTION_MAX,
  exercisesInPart,
  moveInBlock,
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
  ...tidyRest(first),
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
  /** For a plan of a trainer for a client: that can have a part in which the client chooses. */
  forClient?: boolean;
  saveLabel: string;
  /** Both throw an Error with a message for the user when it fails. */
  onSave: (input: PlanInput) => Promise<void>;
  /** Without it, the plan can't be deleted here. */
  onDelete?: () => Promise<void>;
  /** For a plan a client has: archiving and deleting are then in a menu in the top bar. */
  clientMenu?: {
    clientName: string;
    archived: boolean;
    /** Archives the plan, or gives it back to the client. Throws like onSave. */
    onArchive: (archived: boolean) => Promise<void>;
  };
  /** Offers help with a first plan. Called when the user turns that down or stops it. */
  onGuideEnd?: () => void;
  /** After saving, deleting or archiving: leave the screen. */
  onDone: (kind: Action) => void;
};

type Action = 'save' | 'delete' | 'archive';

/** The page to make or change a plan, for the user's own plans and those of a trainer's client. */
export default function PlanEditor({
  plan: initial,
  ownTags,
  forClient = false,
  saveLabel,
  onSave,
  onDelete,
  clientMenu,
  onGuideEnd,
  onDone,
}: Props) {
  const [plan] = useState(initial);
  const [name, setName] = useState(plan?.name ?? '');
  const [description, setDescription] = useState(plan?.description ?? '');
  const [tags, setTags] = useState<string[]>(plan?.tags ?? []);
  const [exercises, setExercises] = useState<PlanExercise[]>(plan?.exercises ?? []);
  const pickExercises = useExercisePicker();
  const [busy, setBusy] = useState<Action | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const { offer, bar: undoBar } = useUndo();
  /** The part whose order is being changed. */
  const [ordering, setOrdering] = useState<PartKey | null>(null);
  const [dragging, setDragging] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const scrolled = useRef(0);
  /** The step of the guide that was scrolled to, so typing in the page doesn't scroll again. */
  const shownStep = useRef<GuideStep | null>(null);
  const { height } = useWindowDimensions();
  const [clientChoice, setClientChoice] = useState(plan?.client_choice ?? false);
  /** Shows the parts that aren't in the plan yet. */
  const [addingPart, setAddingPart] = useState(false);
  const [tagsOpen, setTagsOpen] = useState(false);
  /** The steps of the guide the user went past; null when the guide isn't running. */
  const [passed, setPassed] = useState<GuideStep[] | null>(null);
  const step = onGuideEnd && passed ? guideStep(passed, exercises.length > 0) : null;
  const pass = (finished: GuideStep) => setPassed((steps) => steps && [...steps, finished]);

  // Almost every plan has strength; the other parts are there once they have an exercise.
  const isUsed = ({ key }: (typeof PLAN_PARTS)[number]) =>
    key === 'strength' || (key === 'choice' && clientChoice) || exercises.some((e) => e.part === key);
  const unused = PLAN_PARTS.filter((part) => !isUsed(part) && (part.key !== 'choice' || forClient));

  const changed =
    name !== (plan?.name ?? '') ||
    description !== (plan?.description ?? '') ||
    clientChoice !== (plan?.client_choice ?? false) ||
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

  async function run(kind: Action, action: () => Promise<void>) {
    setBusy(kind);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(errorText(e, 'Er ging iets mis. Probeer het opnieuw.'));
      setBusy(null);
      return;
    }
    if (kind === 'archive') {
      // Changes that aren't saved yet are still asked about on the way out.
      setBusy(null);
    } else {
      setDone(true);
      allowLeaving();
    }
    onDone(kind);
  }

  function save() {
    const input = { name: name.trim(), description: description.trim() || null, tags, exercises, client_choice: clientChoice };
    run('save', () => onSave(input));
  }

  function confirmDelete(action: () => Promise<void>) {
    openActionSheet({
      icon: Trash2,
      title: 'Schema verwijderen?',
      body: clientMenu
        ? `Weet je zeker dat je “${plan?.name}” wil verwijderen voor ${clientMenu.clientName}? Het schema verdwijnt definitief, voor jullie allebei. Workouts die al gedaan zijn, blijven bewaard.`
        : `"${plan?.name}" wordt definitief verwijderd.`,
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

  function openClientMenu({ clientName, archived, onArchive }: NonNullable<Props['clientMenu']>) {
    openActionSheet({
      icon: archived ? Archive : ClipboardList,
      title: plan?.name ?? '',
      body: archived
        ? `Dit schema is gearchiveerd. ${clientName} ziet het niet, jij wel.`
        : `Een gearchiveerd schema zie jij nog wel, maar ${clientName} niet meer.`,
      actions: [
        {
          label: archived ? 'Schema terugzetten' : 'Schema archiveren',
          variant: 'secondary',
          onPress: () => run('archive', () => onArchive(!archived)),
        },
        ...(onDelete
          ? [
              {
                label: 'Schema verwijderen',
                variant: 'destructive' as const,
                onPress: () => setTimeout(() => confirmDelete(onDelete), SHEET_GONE_MS),
              },
            ]
          : []),
      ],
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

  /** Scrolls to an exercise that was dropped out of sight: the list is long again, and its place far away. */
  function showPlaced(top: number) {
    if (top > EDGE && top < height - EDGE * 2) return;
    scroll.current?.scrollTo({ y: Math.max(0, scrolled.current + top - EDGE), animated: true });
  }

  /** A step of the guide, in the place it is about. */
  function guide(at: GuideStep, action?: { label: string; onPress: () => void; disabled?: boolean }) {
    if (step !== at || !onGuideEnd) return null;
    return <PlanGuide key={at} step={at} action={action} onStop={onGuideEnd} />;
  }

  function choose(part: PartKey) {
    pickExercises({
      // Everything fits Client's choice, so no exercises go first there.
      part: part === 'choice' ? undefined : part,
      selected: exercisesInPart(exercises, part).map((e) => e.exercise_id),
      onDone: (ids) => {
        setExercises((current) => withPart(current, part, ids));
        setAddingPart(false);
      },
    });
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

  function exerciseRow(exercise: PlanExercise, sorting?: Sorting) {
    return (
      <PlanExerciseRow
        key={exercise.exercise_id}
        exercise={exercise}
        onChange={(next) => setExercises((current) => current.map((e) => (isSame(e, exercise) ? next : e)))}
        onRemove={() => removeExercise(exercise)}
        partners={exercise.block ? [] : partnersOf(exercise)}
        sorting={sorting}
      />
    );
  }

  /** An exercise on its own, or a superset or circuit with its rounds and rest. */
  function groupRow(part: PartKey, group: Placed<PlanExercise>[], sorting?: Sorting) {
    const [{ item: first }] = group;
    const { block } = first;
    if (!block) return exerciseRow(first, sorting);
    const name = blockName(group.length);
    const share = (change: (e: PlanExercise) => PlanExercise) =>
      setExercises((current) => current.map((e) => (e.block === block ? change(e) : e)));
    return (
      <BlockFrame
        size={group.length}
        partners={partnersOf(first)}
        onUnlink={() => setExercises((current) => unlinkBlock(current, block))}
        sorting={sorting}
        names={group.map(({ item }) => exerciseName(item.exercise_id)).join(' + ')}
      >
        <View style={styles.block}>
          <SetsField
            name={name}
            label="Rondes"
            value={first.sets}
            onChange={(rounds) => share((e) => ({ ...e, ...withSets(e, rounds) }))}
          />
          <Text style={styles.caption}>Rust na elke ronde</Text>
          <RestPicker name={name} value={first} onChange={(rest) => share((e) => ({ ...e, ...rest }))} />
        </View>
        <SortableList
          rows={group.map(({ item }) => ({ key: item.exercise_id, render: (inner) => exerciseRow(item, inner) }))}
          onMove={(from, to) => setExercises((current) => moveInBlock(current, part, block, from, to))}
          onDragging={setDragging}
          onPlaced={showPlaced}
        />
      </BlockFrame>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      {clientMenu && (
        <Stack.Screen
          options={{
            headerRight: () => (
              <HeaderIconButton
                icon={Ellipsis}
                accessibilityLabel="Schema archiveren of verwijderen"
                onPress={() => !busy && openClientMenu(clientMenu)}
              />
            ),
          }}
        />
      )}
      <ScrollView
        ref={scroll}
        onScroll={({ nativeEvent }) => (scrolled.current = nativeEvent.contentOffset.y)}
        scrollEventThrottle={32}
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        scrollEnabled={!dragging}
      >
        {onGuideEnd && !passed && <GuideOffer onStart={() => setPassed([])} onDecline={onGuideEnd} />}
        {guide('name', { label: 'Volgende', onPress: () => pass('name'), disabled: !name.trim() })}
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

        {(step === 'exercises' || step === 'targets') && (
          // Its place is only known here, once the step before it is gone from the page.
          <View
            key={step}
            onLayout={({ nativeEvent }) => {
              if (shownStep.current === step) return;
              shownStep.current = step;
              scroll.current?.scrollTo({ y: nativeEvent.layout.y - layout.screenMargin, animated: true });
            }}
          >
            {guide('exercises', { label: 'Oefeningen kiezen', onPress: () => choose('strength') })}
            {guide('targets', { label: 'Volgende', onPress: () => pass('targets') })}
          </View>
        )}
        <View style={styles.section}>
          <SectionHeading>Onderdelen</SectionHeading>
          <View style={styles.parts}>
            {PLAN_PARTS.filter(isUsed).map((part) => {
              const chosen = exercisesInPart(exercises, part.key);
              const groups = groupBlocks(chosen);
              const isOrdering = ordering === part.key && groups.length > 1;
              return (
                <ListSection key={part.key}>
                  {part.key === 'choice' && forClient ? (
                    // Here it is up to the client. Once they chose something, the part stays.
                    <ListRow
                      label={part.label}
                      detail={chosen.length > 0 ? 'Gekozen door je klant' : 'Je klant kiest hier zelf oefeningen'}
                      leading={<IconTile icon={part.icon} tone="ember" />}
                      trailing={chosen.length > 0 ? <View /> : <Icon icon={X} size={icon.sizeInline} color={colors.textMuted} />}
                      accessibilityHint={chosen.length > 0 ? undefined : 'Haalt dit onderdeel weg'}
                      onPress={chosen.length > 0 ? undefined : () => setClientChoice(false)}
                    />
                  ) : (
                    <ListRow
                      label={part.label}
                      detail={part.key === 'choice' ? 'Kies hier zelf nog oefeningen' : undefined}
                      leading={<IconTile icon={part.icon} tone={chosen.length > 0 ? 'ember' : 'neutral'} />}
                      trailing={<Icon icon={Plus} size={icon.sizeInline} color={colors.brandPrimary} />}
                      accessibilityHint="Oefeningen toevoegen"
                      onPress={() => choose(part.key)}
                    />
                  )}
                  {groups.length > 1 && (
                    <View style={styles.order}>
                      <Text style={styles.hint}>{isOrdering ? '' : 'Hou vast om te verslepen'}</Text>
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
                  {!isOrdering && groups.length > 0 && (
                    <SortableList
                      rows={groups.map((group) => ({
                        key: group[0].item.exercise_id,
                        render: (sorting) => groupRow(part.key, group, sorting),
                      }))}
                      onMove={(from, to) => setExercises((current) => moveInPart(current, part.key, from, to))}
                      onDragging={setDragging}
                      onPlaced={showPlaced}
                    />
                  )}
                </ListSection>
              );
            })}
          </View>
          {unused.length > 0 && (
            <ListSection>
              <ListRow
                label="Onderdeel toevoegen"
                detail={addingPart ? undefined : forClient && !clientChoice ? 'Warm-up, Client’s choice en meer' : 'Warm-up, cardio en meer'}
                expanded={addingPart}
                trailing={<Icon icon={addingPart ? ChevronUp : ChevronDown} size={icon.sizeInline} color={colors.textMuted} />}
                onPress={() => setAddingPart(!addingPart)}
              />
              {addingPart &&
                unused.map((part) => (
                  <ListRow
                    key={part.key}
                    label={part.label}
                    detail={part.key === 'choice' ? 'Je klant kiest hier zelf oefeningen' : undefined}
                    leading={<IconTile icon={part.icon} />}
                    trailing={<Icon icon={Plus} size={icon.sizeInline} color={colors.brandPrimary} />}
                    accessibilityHint={part.key === 'choice' ? 'Voegt dit onderdeel toe' : 'Oefeningen toevoegen'}
                    onPress={() => {
                      if (part.key !== 'choice') return choose(part.key);
                      setClientChoice(true);
                      setAddingPart(false);
                    }}
                  />
                ))}
            </ListSection>
          )}
        </View>

        <View style={styles.section}>
          <ListSection>
            <ListRow
              label="Tags"
              detail={tags.length > 0 ? tags.join(', ') : 'Optioneel, om je schema’s te herkennen'}
              expanded={tagsOpen}
              trailing={<Icon icon={tagsOpen ? ChevronUp : ChevronDown} size={icon.sizeInline} color={colors.textMuted} />}
              onPress={() => setTagsOpen(!tagsOpen)}
            />
          </ListSection>
          {tagsOpen && (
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
          )}
        </View>

        {onDelete && !clientMenu && (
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
        {guide('save')}
        <PrimaryButton
          label={saveLabel}
          onPress={save}
          loading={busy === 'save'}
          disabled={!name.trim() || busy === 'delete' || busy === 'archive'}
        />
      </View>
    </SafeAreaView>
  );
}

/** An exercise closer than this to the edge of the screen counts as out of sight. */
const EDGE = 120;

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  fields: { gap: space[4] },
  section: { gap: space[3] },
  parts: { gap: layout.linkGap },
  hint: { ...typography.caption, flex: 1, color: colors.textMuted },
  order: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[4], paddingVertical: space[3] },
  block: { gap: space[2], paddingHorizontal: space[4], paddingBottom: space[2] },
  caption: { ...typography.label, color: colors.textSecondary },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
