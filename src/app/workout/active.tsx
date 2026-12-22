import { router, Stack } from 'expo-router';
import { Dumbbell, X } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HeaderIconButton from '../../components/HeaderIconButton';
import PrimaryButton from '../../components/PrimaryButton';
import { FieldMessage } from '../../components/TextField';
import { Icon } from '../../design-system/Icon';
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
      Alert.alert('Nog geen sets klaar', 'Vink minstens één set af om je workout te bewaren.');
      return;
    }
    if (open === 0) return save(current);
    Alert.alert(
      'Workout afronden?',
      `${setsText(open)} ${open === 1 ? 'is' : 'zijn'} ingevuld maar niet afgevinkt. Die ${open === 1 ? 'wordt' : 'worden'} niet bewaard.`,
      [
        { text: 'Verder trainen', style: 'cancel' },
        { text: 'Afronden', onPress: () => save(current) },
      ],
    );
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
    Alert.alert('Workout weggooien?', 'De sets van deze workout worden niet bewaard.', [
      { text: 'Verder trainen', style: 'cancel' },
      {
        text: 'Weggooien',
        style: 'destructive',
        onPress: () => {
          router.back();
          setDraft(null);
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: draft?.name ?? 'Workout',
          headerLeft: () => <HeaderIconButton icon={X} accessibilityLabel="Sluiten" onPress={() => router.back()} />,
        }}
      />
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
                <Icon icon={Dumbbell} size={space[12]} color={colors.textMuted} />
                <Text style={styles.emptyText}>Voeg je eerste oefening toe en vul je sets in.</Text>
              </View>
            )}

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
  empty: { alignItems: 'center', gap: space[4], paddingVertical: space[12] },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
