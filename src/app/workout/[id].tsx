import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { openActionSheet } from '../../components/ActionSheet';
import HeaderTextButton from '../../components/HeaderTextButton';
import PrimaryButton from '../../components/PrimaryButton';
import { FieldMessage } from '../../components/TextField';
import { colors, layout, space, typography } from '../../design-system/theme';
import { useProfile } from '../../profile/ProfileProvider';
import { useReplies } from '../../replies/RepliesProvider';
import ReplyCard from '../../replies/ReplyCard';
import WorkoutDetails from '../../workouts/WorkoutDetails';
import { useWorkouts } from '../../workouts/WorkoutsProvider';
import { deleteWorkout } from '../../workouts/workoutsApi';

/** A saved workout: when it was, how much, and every set. It can be corrected or deleted. */
export default function WorkoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { workouts, remove } = useWorkouts();
  const { profile } = useProfile();
  const { replies } = useReplies();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const workout = workouts?.find((w) => w.id === id);
  const units = profile?.unit_system ?? 'metric';

  function confirmDelete(workoutId: string) {
    openActionSheet({
      icon: Trash2,
      title: 'Workout verwijderen?',
      body: 'De sets tellen dan ook niet meer mee voor je records en je streak.',
      actions: [
        {
          label: 'Workout verwijderen',
          variant: 'danger',
          onPress: async () => {
            setDeleting(true);
            setError(null);
            try {
              await deleteWorkout(workoutId);
            } catch {
              setError('Je workout kon niet verwijderd worden. Probeer het opnieuw.');
              setDeleting(false);
              return;
            }
            router.back();
            remove(workoutId);
          },
        },
      ],
      cancel: 'Bewaren',
    });
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: workout?.name ?? 'Workout',
          headerRight: () =>
            workout && (
              <HeaderTextButton
                label="Bewerken"
                accessibilityLabel="Workout bewerken"
                onPress={() => router.push({ pathname: '/workout/edit/[id]', params: { id } })}
                disabled={deleting}
              />
            ),
        }}
      />
      {!workout ? (
        <Text style={styles.missing}>Deze workout is niet gevonden.</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <WorkoutDetails
            workout={workout}
            units={units}
            reply={replies
              ?.filter((r) => r.workout_id === workout.id)
              .map((r) => (
                <ReplyCard key={r.id} title={`Antwoord van ${r.trainer_name ?? 'je Personal Trainer'}`} reply={r} />
              ))}
          />

          {error && <FieldMessage text={error} />}
          <PrimaryButton
            label="Workout verwijderen"
            variant="destructive"
            onPress={() => confirmDelete(workout.id)}
            loading={deleting}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
