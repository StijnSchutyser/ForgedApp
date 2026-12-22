import { router, Stack, useLocalSearchParams } from 'expo-router';
import { X } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HeaderIconButton from '../../components/HeaderIconButton';
import { ListRow, ListSection } from '../../components/List';
import PrimaryButton from '../../components/PrimaryButton';
import { FieldMessage } from '../../components/TextField';
import { colors, layout, space, typography } from '../../design-system/theme';
import { useProfile } from '../../profile/ProfileProvider';
import { dateText, durationText, setText, timeText, volumeText } from '../../workouts/format';
import { setCount, volumeKg } from '../../workouts/stats';
import { useWorkouts } from '../../workouts/WorkoutsProvider';
import { deleteWorkout } from '../../workouts/workoutsApi';

/** A saved workout: when it was, how much, and every set. Also shown right after saving. */
export default function WorkoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { workouts, remove } = useWorkouts();
  const { profile } = useProfile();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const workout = workouts?.find((w) => w.id === id);
  const units = profile?.unit_system ?? 'metric';

  function confirmDelete(workoutId: string) {
    Alert.alert('Workout verwijderen?', 'De sets tellen dan ook niet meer mee voor je records en je streak.', [
      { text: 'Annuleren', style: 'cancel' },
      {
        text: 'Verwijderen',
        style: 'destructive',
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
    ]);
  }

  const volume = workout ? volumeKg(workout) : 0;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: workout?.name ?? 'Workout',
          headerLeft: () => <HeaderIconButton icon={X} accessibilityLabel="Sluiten" onPress={() => router.back()} />,
        }}
      />
      {!workout ? (
        <Text style={styles.missing}>Deze workout is niet gevonden.</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <ListSection>
            <ListRow
              label="Wanneer"
              value={`${dateText(new Date(workout.started_at))}, ${timeText(new Date(workout.started_at))}`}
            />
            <ListRow label="Duur" value={durationText(workout.started_at, workout.finished_at)} />
            <ListRow label="Sets" value={String(setCount(workout))} />
            {volume > 0 && <ListRow label="Volume" value={volumeText(volume, units)} />}
          </ListSection>

          {workout.exercises.map((exercise, i) => (
            <View key={i} style={styles.section}>
              <Text style={styles.heading} accessibilityRole="header">
                {exercise.name}
              </Text>
              <ListSection>
                {exercise.sets.map((set, j) => (
                  <ListRow key={j} label={`Set ${j + 1}`} value={setText(set, units)} />
                ))}
              </ListSection>
            </View>
          ))}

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
  section: { gap: space[3] },
  heading: { ...typography.headline, color: colors.textPrimary },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
