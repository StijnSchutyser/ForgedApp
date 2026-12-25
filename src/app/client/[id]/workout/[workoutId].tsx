import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PrimaryButton from '../../../../components/PrimaryButton';
import { colors, layout, space, typography } from '../../../../design-system/theme';
import ClientMissing from '../../../../pro/ClientMissing';
import { useClient } from '../../../../pro/ClientsProvider';
import { useProfile } from '../../../../profile/ProfileProvider';
import ReplyCard from '../../../../replies/ReplyCard';
import WorkoutDetails from '../../../../workouts/WorkoutDetails';

/** A workout of a client, to read and to write something back. */
export default function ClientWorkoutScreen() {
  const { id, workoutId } = useLocalSearchParams<{ id: string; workoutId: string }>();
  const { client, failed, refresh } = useClient(id);
  const { profile } = useProfile();

  if (!client) return <ClientMissing loading={client === undefined && !failed} failed={failed} onRetry={refresh} />;
  const workout = client.workouts.find((w) => w.id === workoutId);
  const reply = client.replies?.find((r) => r.workout_id === workoutId);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: workout?.name ?? 'Workout' }} />
      <ScrollView contentContainerStyle={styles.content}>
        {workout ? (
          <WorkoutDetails
            workout={workout}
            units={profile?.unit_system ?? 'metric'}
            reply={reply && <ReplyCard title="Jouw antwoord" reply={reply} />}
          />
        ) : (
          <Text style={styles.missing}>Deze workout is niet gevonden.</Text>
        )}
      </ScrollView>
      {/* Not there as long as replies don't exist in Supabase yet. */}
      {workout && client.replies && (
        <View style={styles.footer}>
          <PrimaryButton
            label={reply ? 'Antwoord aanpassen' : `Antwoord ${client.profile.first_name ?? 'je klant'}`}
            variant={reply ? 'secondary' : 'primary'}
            onPress={() => router.push({ pathname: '/client/[id]/reply/[workoutId]', params: { id, workoutId } })}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2] },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
});
