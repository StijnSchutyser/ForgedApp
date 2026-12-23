import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { openActionSheet } from '../../components/ActionSheet';
import FloatingPanel from '../../components/FloatingPanel';
import { ListRow, ListSection } from '../../components/List';
import PrimaryButton from '../../components/PrimaryButton';
import Scene from '../../components/Scene';
import SectionHeading from '../../components/SectionHeading';
import { FieldMessage } from '../../components/TextField';
import { colors, layout, space, typography } from '../../design-system/theme';
import { amountUnit } from '../../exercises/amount';
import { blockName } from '../../plans/blocks';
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

  const volume = workout ? volumeKg(workout) : 0;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: workout?.name ?? 'Workout' }} />
      {!workout ? (
        <Text style={styles.missing}>Deze workout is niet gevonden.</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Scene>
            <View style={styles.summary}>
              <Text style={styles.when}>
                {dateText(new Date(workout.started_at))}, {timeText(new Date(workout.started_at))}
              </Text>
              <FloatingPanel style={styles.stats}>
                <Stat label="Duur" value={durationText(workout.started_at, workout.finished_at)} />
                <Stat label="Sets" value={String(setCount(workout))} />
                {volume > 0 && <Stat wide label="Volume" value={volumeText(volume, units)} />}
              </FloatingPanel>
            </View>
          </Scene>

          {workout.exercises.map((exercise, i) => (
            <View key={i} style={styles.section}>
              <SectionHeading>{exercise.name}</SectionHeading>
              {!!(exercise.block || exercise.tempo) && (
                <Text style={styles.detail}>
                  {[
                    exercise.block && blockName(workout.exercises.filter((e) => e.block === exercise.block).length),
                    exercise.tempo && `Tempo ${exercise.tempo}`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              )}
              {!!exercise.note && <Text style={styles.note}>{exercise.note}</Text>}
              <ListSection>
                {exercise.sets.map((set, j) => (
                  <ListRow key={j} label={`Set ${j + 1}`} value={setText(set, units, amountUnit(exercise.exercise_id))} />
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

function Stat({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <View style={[styles.stat, wide && styles.statWide]} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  section: { gap: space[3] },
  summary: { alignSelf: 'stretch', flexGrow: 1, justifyContent: 'space-between', gap: space[12], padding: space[4] },
  when: { ...typography.title, color: colors.textPrimary, padding: space[1] },
  stats: { flexDirection: 'row' },
  stat: { flex: 1, gap: space[1] },
  statWide: { flex: 1.5 },
  statLabel: { ...typography.eyebrow, color: colors.textMuted },
  statValue: { ...typography.title, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  detail: { ...typography.label, color: colors.textMuted },
  note: { ...typography.body, color: colors.textSecondary },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
