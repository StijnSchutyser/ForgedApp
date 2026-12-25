import { router, Stack } from 'expo-router';
import { CircleCheck, Dumbbell, Flag, Trash2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CheckInForm from '../../checkIns/CheckInForm';
import ReviewForm from '../../checkIns/ReviewForm';
import { openActionSheet } from '../../components/ActionSheet';
import Linked from '../../components/Linked';
import PrimaryButton from '../../components/PrimaryButton';
import Scene from '../../components/Scene';
import { FieldMessage } from '../../components/TextField';
import { colors, layout, space, surfaces, typography } from '../../design-system/theme';
import { useExercisePicker } from '../../exercises/ExercisePickerProvider';
import { findExercise } from '../../exercises/library';
import { DATABASE_BEHIND } from '../../lib/supabase';
import BlockFrame from '../../plans/BlockFrame';
import { groupBlocks, linkToBlock, tidyBlocks, unlinkBlock } from '../../plans/blocks';
import type { Partner } from '../../plans/ExerciseOptions';
import { restText } from '../../plans/targets';
import { useTrainers } from '../../pro/TrainersProvider';
import { changeExercise } from '../../rest/rest';
import RestBar from '../../rest/RestBar';
import { countSets, fullTarget, newExercise, toWorkout, withChosen } from '../../workouts/draft';
import { useDraft } from '../../workouts/DraftProvider';
import ExerciseCard from '../../workouts/ExerciseCard';
import { setsText, timeText } from '../../workouts/format';
import { previousSets } from '../../workouts/stats';
import type { Draft, DraftExercise } from '../../workouts/types';
import { useWorkouts } from '../../workouts/WorkoutsProvider';
import { saveWorkout } from '../../workouts/workoutsApi';

/** An exercise that joins a superset or circuit gets its rest; the sets stay as they are, some may be done. */
const sameRest = (first: DraftExercise, added: DraftExercise): DraftExercise => ({
  ...added,
  target: { ...added.target, rest_seconds: fullTarget(first.target).rest_seconds },
});

const blockText = (rest: number) =>
  rest === 0 ? 'Na elkaar, zonder rust' : `Na elkaar, dan ${restText(rest)} rust`;

/**
 * The workout that is going on: exercises with their sets. Closing this screen keeps the workout;
 * Home then shows "Verder gaan". For clients of a trainer, questions come before and after it (Draft.phase).
 */
export default function ActiveWorkoutScreen() {
  const { draft, setDraft } = useDraft();
  const { workouts, add } = useWorkouts();
  const { trainers } = useTrainers();
  const pickExercises = useExercisePicker();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const previousFor = (exerciseId: string) => previousSets(workouts ?? [], exerciseId);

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
      router.replace({ pathname: '/workout/[id]', params: { id: workout.id } });
      setDraft(null);
    } catch (e) {
      const behind = e instanceof Error && e.message === DATABASE_BEHIND;
      setError(
        behind
          ? DATABASE_BEHIND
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

  function exerciseCard(current: Draft, exercise: DraftExercise, index: number) {
    return (
      <ExerciseCard
        key={`${exercise.exerciseId}-${index}`}
        exercise={exercise}
        previous={previousFor(exercise.exerciseId)}
        units={current.units}
        onChange={(next) => setDraft((now) => now && changeExercise(now, index, next))}
        onRemove={() => changeExercises((all) => tidyBlocks(all.filter((_, j) => j !== index)))}
        partners={exercise.block ? [] : partnersOf(current.exercises, index)}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: draft?.name ?? 'Workout' }} />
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
      {draft && draft.phase !== 'checkIn' && draft.phase !== 'review' && (
        <>
          <ScrollView
            contentContainerStyle={styles.content}
            automaticallyAdjustKeyboardInsets
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            // What changes while saving would get lost.
            pointerEvents={saving ? 'none' : 'auto'}
          >
            <Text style={styles.started}>
              Gestart om {timeText(new Date(draft.startedAt))} · {setsText(countSets(draft).done)} klaar
            </Text>

            {draft.exercises.length === 0 && (
              <View style={styles.empty}>
                <Scene icon={Dumbbell} />
                <Text style={styles.emptyText}>Voeg je eerste oefening toe en vul je sets in.</Text>
              </View>
            )}

            <Linked>
              {groupBlocks(draft.exercises).map((group) => {
                const { block, target } = group[0].item;
                const cards = group.map(({ item, index }) => exerciseCard(draft, item, index));
                return (
                  <View key={`${group[0].item.exerciseId}-${group[0].index}`} style={styles.card}>
                    {block ? (
                      <BlockFrame
                        size={group.length}
                        partners={partnersOf(draft.exercises, group[0].index)}
                        detail={blockText(fullTarget(target).rest_seconds)}
                        onUnlink={() => changeExercises((all) => unlinkBlock(all, block))}
                      >
                        {cards}
                      </BlockFrame>
                    ) : (
                      cards
                    )}
                  </View>
                );
              })}
            </Linked>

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
            <RestBar />
            <PrimaryButton label="Workout afronden" onPress={() => finish(draft)} loading={saving} />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.cardGap },
  card: { ...surfaces.card, overflow: 'hidden' },
  started: { ...typography.label, fontVariant: ['tabular-nums'], color: colors.textMuted },
  empty: { alignItems: 'center', gap: space[4], paddingBottom: space[2] },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
