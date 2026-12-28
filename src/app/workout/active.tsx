import { router, Stack } from 'expo-router';
import { CircleCheck, Dumbbell, Flag, Trash2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CheckInForm from '../../checkIns/CheckInForm';
import ReviewForm from '../../checkIns/ReviewForm';
import { openActionSheet } from '../../components/ActionSheet';
import HeaderTextButton from '../../components/HeaderTextButton';
import IconTile from '../../components/IconTile';
import PrimaryButton from '../../components/PrimaryButton';
import { FieldMessage } from '../../components/TextField';
import { useUndo } from '../../components/UndoBar';
import { linear } from '../../design-system/gradient';
import { colors, gradients, layout, radius, space, surfaces, typography } from '../../design-system/theme';
import { useExercisePicker } from '../../exercises/ExercisePickerProvider';
import { findExercise } from '../../exercises/library';
import { NOT_NOW } from '../../lib/errors';
import BlockFrame from '../../plans/BlockFrame';
import { blockName, groupBlocks, linkToBlock, putBack, tidyBlocks, unlinkBlock } from '../../plans/blocks';
import type { Partner } from '../../plans/ExerciseOptions';
import { usePlans } from '../../plans/PlansProvider';
import { restText, tidyRest, type RestTarget } from '../../plans/targets';
import { useTrainers } from '../../pro/TrainersProvider';
import { changeExercise, currentSet } from '../../rest/rest';
import RestBar from '../../rest/RestBar';
import { countSets, fullTarget, newExercise, toWorkout, withChosen } from '../../workouts/draft';
import { useDraft } from '../../workouts/DraftProvider';
import ExerciseCard, { FoldedExercise } from '../../workouts/ExerciseCard';
import { setsText, timeText } from '../../workouts/format';
import { previousSets } from '../../workouts/stats';
import type { Draft, DraftExercise, DraftSet } from '../../workouts/types';
import { useWorkouts } from '../../workouts/WorkoutsProvider';
import { saveWorkout } from '../../workouts/workoutsApi';

/** An exercise that joins a superset or circuit gets its rest; the sets stay as they are, some may be done. */
const sameRest = (first: DraftExercise, added: DraftExercise): DraftExercise => ({
  ...added,
  target: { ...added.target, ...tidyRest(fullTarget(first.target)) },
});

const isSame = (a: DraftExercise, b: DraftExercise) => a.exerciseId === b.exerciseId;

/** The rounds of a superset or circuit, or the sets of an exercise on its own. */
function progressOf(group: DraftExercise[]) {
  const total = Math.max(...group.map((e) => e.sets.length));
  const isDone = (round: number) => group.every((e) => !e.sets[round] || e.sets[round].done);
  return { total, done: Array.from({ length: total }, (_, round) => round).filter(isDone).length };
}

const blockText = (rest: RestTarget) =>
  restText(rest) === 'geen' ? 'Na elkaar, zonder rust' : `Na elkaar, dan ${restText(rest)} rust`;

/**
 * The workout that is going on: exercises with their sets. Closing this screen keeps the workout;
 * Home then shows "Verder gaan". For clients of a trainer, questions come before and after it (Draft.phase).
 */
export default function ActiveWorkoutScreen() {
  const { draft, setDraft } = useDraft();
  const { workouts, add } = useWorkouts();
  const { trainers } = useTrainers();
  const { plans } = usePlans();
  const pickExercises = useExercisePicker();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { offer, bar: undoBar } = useUndo();
  /** A finished exercise the user opened to look at or to correct. */
  const [shown, setShown] = useState<string | null>(null);

  // Goes to the exercise that is on: the one the user opened, or the next one after the last set.
  const scroll = useRef<ScrollViewInstance>(null);
  const current = draft ? currentSet(draft) : null;
  const groups = groupBlocks(draft?.exercises ?? []);
  const currentGroup = groups.findIndex((group) => group.some(({ index }) => index === current?.exercise));
  const scrolledTo = useRef(0);

  // A new rest opens the big timer, unless the user made the last one small.
  const rest = draft?.rest;
  const lastRest = useRef(rest?.startedAt);
  useEffect(() => {
    if (!rest || rest.startedAt === lastRest.current) return;
    lastRest.current = rest.startedAt;
    if (draft?.restSmall) return;
    Keyboard.dismiss();
    router.push('/workout/rest');
  }, [rest, draft?.restSmall]);

  const previousFor = (exerciseId: string) => previousSets(workouts ?? [], exerciseId, draft?.planId);

  function changeExercises(change: (exercises: DraftExercise[]) => DraftExercise[]) {
    setDraft((now) => now && { ...now, exercises: change(now.exercises) });
  }

  function addExercises(current: Draft) {
    pickExercises({
      selected: [...new Set(current.exercises.map((e) => e.exerciseId))],
      onDone: (ids) =>
        changeExercises((exercises) =>
          withChosen(exercises, ids, (id) => {
            const exercise = findExercise(id);
            return exercise ? [newExercise(exercise, previousFor(id))] : [];
          }),
        ),
    });
  }

  function finish(current: Draft) {
    const { done, open } = countSets(current);
    if (done === 0) {
      openActionSheet({
        icon: CircleCheck,
        title: 'Nog geen sets klaar',
        body: 'Vink minstens één set af om je workout te bewaren.',
        cancel: 'Verder trainen',
      });
      return;
    }
    if (open === 0) return wrapUp(current);
    openActionSheet({
      icon: Flag,
      title: 'Workout afronden?',
      body: `${setsText(open)} ${open === 1 ? 'is' : 'zijn'} ingevuld maar niet afgevinkt. Die ${open === 1 ? 'wordt' : 'worden'} niet bewaard.`,
      actions: [{ label: 'Workout afronden', onPress: () => wrapUp(current) }],
      cancel: 'Verder trainen',
    });
  }

  /** The sets are done: first the questions for who has a trainer, otherwise save right away. */
  function wrapUp(current: Draft) {
    if (!trainers.length) return save(current);
    Keyboard.dismiss();
    setError(null);
    setDraft((now) => now && { ...now, phase: 'review', finishedAt: new Date().toISOString(), rest: null });
  }

  /** The clock starts after the questions. */
  const startTraining = (change?: Partial<Draft>) =>
    setDraft((now) => now && { ...now, ...change, phase: 'training', startedAt: new Date().toISOString() });

  async function save(current: Draft) {
    setSaving(true);
    setError(null);
    try {
      const workout = await saveWorkout(toWorkout(current));
      add(workout);
      router.replace({ pathname: '/workout/done', params: { id: workout.id } });
      setDraft(null);
    } catch (e) {
      const behind = e instanceof Error && e.message === NOT_NOW;
      setError(
        behind
          ? NOT_NOW
          : 'Je workout kon niet opgeslagen worden. Hij blijft op je toestel staan. Probeer het opnieuw.',
      );
      setSaving(false);
    }
  }

  function confirmDiscard() {
    openActionSheet({
      icon: Trash2,
      title: 'Workout weggooien?',
      body: 'De sets van deze workout worden niet bewaard.',
      actions: [
        {
          label: 'Workout weggooien',
          variant: 'danger',
          onPress: () => {
            router.back();
            setDraft(null);
          },
        },
      ],
      cancel: 'Verder trainen',
    });
  }

  /** The exercises that can still join the one at this place, or its block. */
  function partnersOf(all: DraftExercise[], index: number): Partner[] {
    return all.flatMap((other, i) =>
      i === index || other.block
        ? []
        : {
            key: `${other.exerciseId}-${i}`,
            name: other.name,
            onLink: () => changeExercises((current) => linkToBlock(current, index, i, sameRest)),
          },
    );
  }

  function removeExercise({ exercises }: Draft, index: number) {
    const { name, sets } = exercises[index];
    const done = sets.filter((set) => set.done).length;
    changeExercises((all) => tidyBlocks(all.filter((_, i) => i !== index)));
    offer(`${name}${done ? ` en ${setsText(done)}` : ''} verwijderd`, () =>
      changeExercises((all) => putBack(exercises, index, all, isSame)),
    );
  }

  function removeSet({ exercises }: Draft, index: number, set: number) {
    const { exerciseId, name, sets } = exercises[index];
    const change = (update: (sets: DraftSet[]) => DraftSet[]) =>
      changeExercises((all) =>
        all.map((e, i) => (i === index && e.exerciseId === exerciseId ? { ...e, sets: update(e.sets) } : e)),
      );
    change((all) => all.filter((_, i) => i !== set));
    offer(`Set ${set + 1} van ${name} verwijderd`, () =>
      change((all) => [...all.slice(0, set), sets[set], ...all.slice(set)]),
    );
  }

  function exerciseCard(now: Draft, exercise: DraftExercise, index: number, onClose?: () => void) {
    return (
      <ExerciseCard
        key={`${exercise.exerciseId}-${index}`}
        exercise={exercise}
        previous={previousFor(exercise.exerciseId)}
        units={now.units}
        current={current?.exercise === index ? current.set : null}
        onChange={(next) => setDraft((latest) => latest && changeExercise(latest, index, next))}
        onRemove={() => removeExercise(now, index)}
        onRemoveSet={(set) => removeSet(now, index, set)}
        partners={partnersOf(now.exercises, index)}
        onClose={onClose}
      />
    );
  }

  // Exercises the client chose beforehand are already in the workout.
  const plan = plans?.find((p) => p.id === draft?.planId);
  const clientChoice = !!plan?.client_choice && !plan.exercises.some((e) => e.part === 'choice');
  const isTraining = !!draft && draft.phase !== 'checkIn' && draft.phase !== 'review';
  const counted = draft ? countSets(draft) : { all: 0, done: 0 };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: draft?.name ?? 'Workout',
          headerRight: () =>
            draft && isTraining && (
              <HeaderTextButton
                label="Afronden"
                accessibilityLabel="Workout afronden"
                onPress={() => finish(draft)}
                disabled={saving}
              />
            ),
        }}
      />
      {draft?.phase === 'checkIn' && (
        <CheckInForm
          value={draft.checkIn}
          onChange={(checkIn) => setDraft((now) => now && { ...now, checkIn })}
          trainers={trainers}
          onStart={() => startTraining()}
          onSkip={() => startTraining({ checkIn: undefined })}
        />
      )}
      {draft?.phase === 'review' && (
        <ReviewForm
          value={draft.review}
          onChange={(review) => setDraft((now) => now && { ...now, review })}
          trainers={trainers}
          shared={draft.shared ?? true}
          onShare={(shared) => setDraft((now) => now && { ...now, shared })}
          onSave={() => save(draft)}
          // The choice to share still counts: that is not one of the questions.
          onSkip={() => save({ ...draft, review: undefined })}
          onBack={() => {
            setError(null);
            setDraft((now) => now && { ...now, phase: 'training', finishedAt: undefined });
          }}
          saving={saving}
          error={error}
        />
      )}
      {draft && isTraining && (
        <>
          <View
            style={styles.progress}
            accessible
            accessibilityLabel={`${counted.done} van ${setsText(counted.all)} klaar. Gestart om ${timeText(new Date(draft.startedAt))}`}
          >
            <View style={styles.progressTexts}>
              <Text style={styles.progressText}>
                {counted.all ? `${counted.done} van ${setsText(counted.all)} klaar` : 'Nog geen oefeningen'}
              </Text>
              <Text style={styles.progressText}>Gestart om {timeText(new Date(draft.startedAt))}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.trackDone, { width: `${counted.all ? (counted.done / counted.all) * 100 : 0}%` }]} />
            </View>
          </View>
          <ScrollView
            ref={scroll}
            contentContainerStyle={styles.content}
            automaticallyAdjustKeyboardInsets
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            // What changes while saving would get lost.
            pointerEvents={saving ? 'none' : 'auto'}
          >
            {draft.exercises.length === 0 && (
              <View style={styles.empty}>
                <IconTile icon={Dumbbell} size={72} tone="ember" />
                <Text style={styles.emptyText}>Voeg je eerste oefening toe en vul je sets in.</Text>
              </View>
            )}

            <View style={styles.exercises}>
              {groups.map((group, place) => {
                const [first, ...others] = group.map(({ item }) => item);
                const { block, target } = first;
                const key = `${first.exerciseId}-${group[0].index}`;
                const isCurrent = place === currentGroup;
                const { done, total } = progressOf(group.map(({ item }) => item));
                const close = !isCurrent && shown === key ? () => setShown(null) : undefined;
                const cards = () => group.map(({ item, index }, i) => exerciseCard(draft, item, index, i === 0 ? close : undefined));
                return (
                  <View
                    key={key}
                    style={styles.card}
                    onLayout={({ nativeEvent: { layout: at } }) => {
                      if (!isCurrent || scrolledTo.current === currentGroup) return;
                      scrolledTo.current = currentGroup;
                      scroll.current?.scrollTo({ y: at.y, animated: true });
                    }}
                  >
                    {!isCurrent && !close ? (
                      <FoldedExercise
                        name={first.name}
                        detail={
                          block ? `${blockName(group.length)} met ${others.map((e) => e.name).join(' en ')}` : undefined
                        }
                        done={done}
                        total={total}
                        onOpen={() => {
                          Keyboard.dismiss();
                          // Something left to do: then this is what they are doing now.
                          if (done < total) {
                            const at = { exerciseId: first.exerciseId, exercise: group[0].index };
                            setDraft((now) => now && { ...now, at });
                          } else setShown(key);
                        }}
                      />
                    ) : block ? (
                      <BlockFrame
                        size={group.length}
                        partners={[]}
                        detail={blockText(fullTarget(target))}
                        onUnlink={() => changeExercises((all) => unlinkBlock(all, block))}
                      >
                        {cards()}
                      </BlockFrame>
                    ) : (
                      cards()
                    )}
                  </View>
                );
              })}
            </View>

            {clientChoice && (
              <View style={styles.choice}>
                <Text style={styles.choiceTitle}>Client’s choice</Text>
                <Text style={styles.choiceText}>Je Personal Trainer laat je hier zelf nog oefeningen kiezen.</Text>
              </View>
            )}
            <PrimaryButton
              label="Oefening toevoegen"
              variant="secondary"
              onPress={() => addExercises(draft)}
              disabled={saving}
            />
            <PrimaryButton
              label="Workout weggooien"
              variant="destructive"
              onPress={confirmDiscard}
              disabled={saving}
            />
          </ScrollView>

          <View style={styles.footer}>
            {error && <FieldMessage text={error} />}
            {undoBar}
            <RestBar />
            {/* As long as there is a set to do, that has the amber button; then Afronden is in the top bar. */}
            {(!current || saving) && counted.all > 0 && (
              <PrimaryButton label="Workout afronden" onPress={() => finish(draft)} loading={saving} />
            )}
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: layout.screenMargin, paddingTop: 0, gap: layout.cardGap },
  exercises: { gap: layout.linkGap },
  card: { ...surfaces.card, overflow: 'hidden' },
  progress: { gap: space[2], paddingHorizontal: layout.screenMargin, paddingTop: space[1], paddingBottom: space[3] },
  progressTexts: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space[3] },
  progressText: { ...typography.body, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  track: { height: space[1], borderRadius: radius.pill, backgroundColor: colors.ring, overflow: 'hidden' },
  trackDone: { height: '100%', borderRadius: radius.pill, backgroundImage: linear(gradients.progress, 90) },
  empty: { alignItems: 'center', gap: space[4], paddingBottom: space[2] },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  choice: { gap: space[1], paddingTop: space[2] },
  choiceTitle: { ...typography.headline, color: colors.textPrimary },
  choiceText: { ...typography.body, color: colors.textSecondary },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
