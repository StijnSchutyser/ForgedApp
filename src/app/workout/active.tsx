import { router, Stack } from 'expo-router';
import { CircleCheck, Dumbbell, Flag, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { openActionSheet } from '../../components/ActionSheet';
import Linked from '../../components/Linked';
import PrimaryButton from '../../components/PrimaryButton';
import Scene from '../../components/Scene';
import { FieldMessage } from '../../components/TextField';
import { colors, layout, space, typography } from '../../design-system/theme';
import { useExercisePicker } from '../../exercises/ExercisePickerProvider';
import { findExercise } from '../../exercises/library';
import { countSets, newExercise, toWorkout, withChosen } from '../../workouts/draft';
import { useDraft } from '../../workouts/DraftProvider';
import ExerciseCard from '../../workouts/ExerciseCard';
import { setsText, timeText } from '../../workouts/format';
import { previousSets } from '../../workouts/stats';
import type { Draft, DraftExercise } from '../../workouts/types';
import { useWorkouts } from '../../workouts/WorkoutsProvider';
import { saveWorkout } from '../../workouts/workoutsApi';

/**
 * The workout that is going on: exercises with their sets. Closing this screen keeps the workout;
 * Home then shows "Verder gaan".
 */
export default function ActiveWorkoutScreen() {
  const { draft, setDraft } = useDraft();
  const { workouts, add } = useWorkouts();
  const pickExercises = useExercisePicker();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    if (open === 0) return save(current);
    openActionSheet({
      icon: Flag,
      title: 'Workout afronden?',
      body: `${setsText(open)} ${open === 1 ? 'is' : 'zijn'} ingevuld maar niet afgevinkt. Die ${open === 1 ? 'wordt' : 'worden'} niet bewaard.`,
      actions: [{ label: 'Workout afronden', onPress: () => save(current) }],
      cancel: 'Verder trainen',
    });
  }

  async function save(current: Draft) {
    setSaving(true);
    setError(null);
    try {
      const workout = await saveWorkout(toWorkout(current));
      add(workout);
      router.replace({ pathname: '/workout/[id]', params: { id: workout.id } });
      setDraft(null);
    } catch {
      setError('Je workout kon niet opgeslagen worden. Hij blijft op je toestel staan. Probeer het opnieuw.');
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

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: draft?.name ?? 'Workout' }} />
      {draft && (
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
              {draft.exercises.map((exercise, i) => (
                <ExerciseCard
                  key={`${exercise.exerciseId}-${i}`}
                  exercise={exercise}
                  previous={previousFor(exercise.exerciseId)}
                  units={draft.units}
                  onChange={(next) => changeExercises((all) => all.map((e, j) => (j === i ? next : e)))}
                  onRemove={() => changeExercises((all) => all.filter((_, j) => j !== i))}
                />
              ))}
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
  started: { ...typography.label, fontVariant: ['tabular-nums'], color: colors.textMuted },
  empty: { alignItems: 'center', gap: space[4], paddingBottom: space[2] },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
