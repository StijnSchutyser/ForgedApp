import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { PencilOff, Plus, X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { openActionSheet } from '../../../components/ActionSheet';
import PrimaryButton from '../../../components/PrimaryButton';
import TextField, { FieldMessage } from '../../../components/TextField';
import { useUndo } from '../../../components/UndoBar';
import { Icon } from '../../../design-system/Icon';
import { colors, icon, layout, space, surfaces, touch, typography } from '../../../design-system/theme';
import { takesWeight } from '../../../exercises/amount';
import { useExercisePicker } from '../../../exercises/ExercisePickerProvider';
import { findExercise } from '../../../exercises/library';
import { putBack, tidyBlocks } from '../../../plans/blocks';
import { NAME_MAX } from '../../../plans/types';
import { useProfile } from '../../../profile/ProfileProvider';
import type { UnitSystem } from '../../../profile/types';
import { EMPTY_SET, fromEditable, fullTarget, newExercise, toEditable, unitOf } from '../../../workouts/draft';
import { withExtraSet } from '../../../workouts/ExerciseCard';
import { setsText } from '../../../workouts/format';
import SetRow, { SetHeader } from '../../../workouts/SetRow';
import type { DraftExercise, DraftSet, Workout } from '../../../workouts/types';
import { useWorkouts } from '../../../workouts/WorkoutsProvider';
import { updateWorkout } from '../../../workouts/workoutsApi';

/** Correct a saved workout: the same fields as while training. */
export default function EditWorkoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { workouts } = useWorkouts();
  const { profile } = useProfile();
  const workout = workouts?.find((w) => w.id === id);
  if (!workout || !profile) return <Text style={styles.missing}>Deze workout is niet gevonden.</Text>;
  return <Editor workout={workout} units={profile.unit_system} />;
}

const allDone = (sets: DraftSet[]) => sets.map((set) => ({ ...set, done: true }));

function Editor({ workout, units }: { workout: Workout; units: UnitSystem }) {
  const { add } = useWorkouts();
  const pickExercises = useExercisePicker();
  const { offer, bar: undoBar } = useUndo();
  const [initial] = useState(() => toEditable(workout.exercises, units));
  const [name, setName] = useState(workout.name);
  const [exercises, setExercises] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const changed = name.trim() !== workout.name || JSON.stringify(exercises) !== JSON.stringify(initial);

  // Catches the back button, swiping back and Android's back gesture.
  const allowLeaving = usePreventRemove(changed && !saved, ({ repeat }) => {
    openActionSheet({
      icon: PencilOff,
      title: 'Wijzigingen weggooien?',
      body: 'Je workout blijft dan zoals hij was.',
      actions: [
        {
          label: 'Wijzigingen weggooien',
          variant: 'danger',
          onPress: () => {
            setSaved(true);
            repeat();
          },
        },
      ],
      cancel: 'Verder bewerken',
    });
  });

  const changeSets = (index: number, exerciseId: string, update: (sets: DraftSet[]) => DraftSet[]) =>
    setExercises((all) =>
      all.map((e, i) => (i === index && e.exerciseId === exerciseId ? { ...e, sets: allDone(update(e.sets)) } : e)),
    );

  function removeSet({ exerciseId, name: exerciseName, sets }: DraftExercise, index: number, set: number) {
    // Without sets there is no exercise left.
    if (sets.length === 1) return removeExercise(index);
    changeSets(index, exerciseId, (all) => all.filter((_, i) => i !== set));
    offer(`Set ${set + 1} van ${exerciseName} verwijderd`, () =>
      changeSets(index, exerciseId, (all) => [...all.slice(0, set), sets[set], ...all.slice(set)]),
    );
  }

  function removeExercise(index: number) {
    const before = exercises;
    const { name: exerciseName, sets } = before[index];
    setExercises((all) => tidyBlocks(all.filter((_, i) => i !== index)));
    offer(`${exerciseName} en ${setsText(sets.length)} verwijderd`, () =>
      setExercises((all) => putBack(before, index, all, (a, b) => a.exerciseId === b.exerciseId)),
    );
  }

  function addExercises() {
    const present = exercises.map((e) => e.exerciseId);
    pickExercises({
      selected: [...new Set(present)],
      onDone: (ids) =>
        // Unticking doesn't remove an exercise here: its sets were really done.
        setExercises((all) => [
          ...all,
          ...ids
            .filter((id) => !present.includes(id))
            .flatMap((id) => {
              const exercise = findExercise(id);
              return exercise ? [{ ...newExercise(exercise, []), sets: [{ ...EMPTY_SET, done: true }] }] : [];
            }),
        ]),
    });
  }

  async function save() {
    const logged = fromEditable(exercises, units);
    if (!logged) return setError('Vul bij elke set een aantal in, of verwijder de set.');
    if (!logged.length) return setError('Een workout heeft minstens één set. Je kan hem ook verwijderen.');
    setSaving(true);
    setError(null);
    try {
      add(await updateWorkout(workout.id, { name: name.trim(), exercises: logged }));
    } catch {
      setError('Je wijzigingen konden niet opgeslagen worden. Probeer het opnieuw.');
      setSaving(false);
      return;
    }
    setSaved(true);
    allowLeaving();
    router.back();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        pointerEvents={saving ? 'none' : 'auto'}
      >
        <TextField label="Naam" value={name} onChangeText={setName} maxLength={NAME_MAX} returnKeyType="done" />

        {exercises.map((exercise, index) => {
          const { exerciseId, logType, sets } = exercise;
          const weight = takesWeight(exerciseId, logType);
          const unit = unitOf(exercise);
          return (
            <View key={`${exerciseId}-${index}`} style={styles.card}>
              <View style={styles.head}>
                <Text style={styles.title} accessibilityRole="header">
                  {exercise.name}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${exercise.name} verwijderen`}
                  onPress={() => removeExercise(index)}
                  hitSlop={(touch.android - icon.sizeInline) / 2}
                >
                  <Icon icon={X} size={icon.sizeInline} color={colors.textSecondary} />
                </Pressable>
              </View>
              <View style={styles.sets}>
                <SetHeader weight={weight} unit={unit} units={units} previous={false} />
                {sets.map((set, i) => (
                  <SetRow
                    key={i}
                    name={exercise.name}
                    number={i + 1}
                    count={exercise.sets.length}
                    set={set}
                    previous={undefined}
                    target={fullTarget(undefined)}
                    weight={weight}
                    unit={unit}
                    units={units}
                    onChange={(next) => changeSets(index, exerciseId, (all) => all.map((s, j) => (j === i ? next : s)))}
                    onRemove={() => removeSet(exercise, index, i)}
                  />
                ))}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Set toevoegen aan ${exercise.name}`}
                onPress={() => setExercises((all) => all.map((e, i) => (i === index ? withExtraSet(e, true) : e)))}
                android_ripple={{ color: colors.disabledFill }}
                style={({ pressed }) => [styles.add, pressed && styles.pressed]}
              >
                <Icon icon={Plus} size={icon.sizeInline} color={colors.textPrimary} />
                <Text style={styles.addText}>Set toevoegen</Text>
              </Pressable>
            </View>
          );
        })}

        <PrimaryButton label="Oefening toevoegen" variant="secondary" onPress={addExercises} />
      </ScrollView>

      <View style={styles.footer}>
        {error && <FieldMessage text={error} />}
        {undoBar}
        <PrimaryButton label="Wijzigingen opslaan" onPress={save} loading={saving} disabled={!name.trim() || !changed} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: layout.screenMargin, gap: layout.cardGap },
  card: { ...surfaces.card, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[4], paddingBottom: space[3] },
  title: { ...typography.headline, flex: 1, color: colors.textPrimary },
  sets: { paddingHorizontal: space[2], paddingBottom: space[2] },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    minHeight: touch.android,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderDivider,
  },
  addText: { ...typography.headline, color: colors.textPrimary },
  pressed: { backgroundColor: colors.surfaceRaised },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
