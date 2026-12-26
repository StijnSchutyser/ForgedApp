import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HeaderTextButton from '../../components/HeaderTextButton';
import PrimaryButton from '../../components/PrimaryButton';
import { FieldMessage } from '../../components/TextField';
import { colors, layout, space, typography } from '../../design-system/theme';
import { useExercisePicker } from '../../exercises/ExercisePickerProvider';
import { NOT_NOW } from '../../lib/errors';
import { isDatabaseBehind } from '../../lib/supabase';
import OwnPlanEditor from '../../plans/OwnPlanEditor';
import PlanDetails from '../../plans/PlanDetails';
import PlansLoaded from '../../plans/PlansLoaded';
import { savePlan } from '../../plans/plansApi';
import { usePlans } from '../../plans/PlansProvider';
import { exercisesInPart, withPart } from '../../plans/types';
import { useProfile } from '../../profile/ProfileProvider';
import { useRunningPlanId, useStartWorkout } from '../../workouts/useStartWorkout';
import { useWorkouts } from '../../workouts/WorkoutsProvider';

/** A plan to read and start (/plan/<id>), or the editor for a new one (/plan/new). */
export default function PlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  if (id === 'new') return <OwnPlanEditor onSaved={() => router.back()} />;
  return (
    <PlansLoaded>
      <ReadPlan id={id} />
    </PlansLoaded>
  );
}

function ReadPlan({ id }: { id: string }) {
  const { plans, refresh } = usePlans();
  const pickExercises = useExercisePicker();
  const [choosing, setChoosing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { workouts } = useWorkouts();
  const { profile } = useProfile();
  const startWorkout = useStartWorkout();
  const running = useRunningPlanId() === id;
  const plan = plans?.find((p) => p.id === id);

  if (!plan) {
    return (
      <View style={styles.safe}>
        <Text style={styles.missing}>Dit schema bestaat niet meer.</Text>
      </View>
    );
  }

  const edit = () => router.push({ pathname: '/plan/edit/[id]', params: { id } });
  const empty = plan.exercises.length === 0;

  const choose = () =>
    pickExercises({
      selected: exercisesInPart(plan.exercises, 'choice').map((e) => e.exercise_id),
      onDone: async (ids) => {
        setChoosing(true);
        setError(null);
        try {
          await savePlan({ ...plan, exercises: withPart(plan.exercises, 'choice', ids) }, plan.id);
          await refresh();
        } catch (e) {
          setError(isDatabaseBehind(e) ? NOT_NOW : 'Je keuze kon niet opgeslagen worden. Probeer het opnieuw.');
        }
        setChoosing(false);
      },
    });

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: plan.name,
          headerRight: () => <HeaderTextButton label="Bewerken" accessibilityLabel="Schema bewerken" onPress={edit} />,
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <PlanDetails
          plan={plan}
          workouts={workouts ?? []}
          units={profile?.unit_system ?? 'metric'}
          onChoose={choose}
          choosing={choosing}
        />
        {empty && !plan.client_choice && <Text style={styles.missing}>Er staan nog geen oefeningen in dit schema.</Text>}
      </ScrollView>
      <View style={styles.footer}>
        {error && <FieldMessage text={error} />}
        {empty && !running ? (
          <PrimaryButton label="Oefeningen toevoegen" onPress={edit} />
        ) : (
          <PrimaryButton label={running ? 'Verder gaan' : `Start ${plan.name}`} onPress={() => startWorkout(plan)} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, paddingTop: space[2], gap: layout.sectionGap },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2] },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
