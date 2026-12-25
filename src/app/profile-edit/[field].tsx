import { X } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../auth/AuthProvider';
import Glow from '../../components/Glow';
import PrimaryButton from '../../components/PrimaryButton';
import AgeStep from '../../onboarding/steps/AgeStep';
import BodyStep from '../../onboarding/steps/BodyStep';
import ExperienceStep from '../../onboarding/steps/ExperienceStep';
import GenderStep, { type GenderChoice } from '../../onboarding/steps/GenderStep';
import GoalsStep from '../../onboarding/steps/GoalsStep';
import WeeklyGoalStep from '../../onboarding/steps/WeeklyGoalStep';
import { experienceChange, updateProfile } from '../../profile/profileApi';
import { useProfile } from '../../profile/ProfileProvider';
import type { Profile, ProfileUpdate } from '../../profile/types';
import { FieldMessage } from '../../components/TextField';
import { Icon } from '../../design-system/Icon';
import { colors, icon, layout, space, touch } from '../../design-system/theme';
import { errorText } from '../../lib/errors';

type Field = 'gender' | 'age' | 'body' | 'experience' | 'goals' | 'weekly-goal';

/** Edit one onboarding answer from the profile, reusing the onboarding step screens. */
export default function ProfileEditScreen() {
  const { field } = useLocalSearchParams<{ field: Field }>();
  const { profile } = useProfile();
  if (!profile) return null;
  return <Editor field={field} profile={profile} />;
}

function Editor({ field, profile }: { field: Field; profile: Profile }) {
  const { session } = useAuth();
  const { refresh } = useProfile();

  const [gender, setGender] = useState<GenderChoice>(profile.gender ?? 'unspecified');
  const [age, setAge] = useState(profile.age);
  const [unitSystem, setUnitSystem] = useState(profile.unit_system);
  const [heightCm, setHeightCm] = useState(profile.height_cm);
  const [weightKg, setWeightKg] = useState(profile.weight_kg);
  const [experience, setExperience] = useState(profile.training_experience ?? null);
  const [goals, setGoals] = useState(profile.goals);
  const [weeklyGoal, setWeeklyGoal] = useState(profile.weekly_goal ?? null);
  /** Whether the numbers that were typed can be saved. */
  const [valid, setValid] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function changes(): ProfileUpdate {
    switch (field) {
      case 'gender':
        return { gender: gender === 'female' || gender === 'male' ? gender : null };
      case 'age':
        return { age };
      case 'body':
        return { unit_system: unitSystem, height_cm: heightCm, weight_kg: weightKg };
      case 'experience':
        // Saving the same level again must not restart the progress towards the next one.
        return experience === profile.training_experience ? {} : experienceChange(experience);
      case 'goals':
        return { goals };
      case 'weekly-goal':
        return { weekly_goal: weeklyGoal };
    }
  }

  async function save() {
    if (!session) return;
    setSaving(true);
    setError(null);
    try {
      const update = changes();
      if (Object.keys(update).length > 0) {
        await updateProfile(session.user.id, update);
        await refresh();
      }
      router.back();
    } catch (e) {
      setError(errorText(e, 'Opslaan mislukt.'));
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.glow}>
        <Glow tone="quiet" />
      </View>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sluiten zonder opslaan"
          onPress={() => router.back()}
          hitSlop={(touch.ios - icon.size) / 2}
        >
          <Icon icon={X} color={colors.textPrimary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        {field === 'gender' && <GenderStep value={gender} onChange={setGender} />}
        {field === 'age' && <AgeStep value={age} onChange={setAge} onValid={setValid} />}
        {field === 'body' && (
          <BodyStep
            unitSystem={unitSystem}
            onUnitSystemChange={setUnitSystem}
            heightCm={heightCm}
            onHeightChange={setHeightCm}
            weightKg={weightKg}
            onWeightChange={setWeightKg}
            onValid={setValid}
          />
        )}
        {field === 'experience' && <ExperienceStep value={experience} onChange={setExperience} />}
        {field === 'goals' && <GoalsStep value={goals} onChange={setGoals} />}
        {field === 'weekly-goal' && <WeeklyGoalStep value={weeklyGoal} onChange={setWeeklyGoal} />}
      </ScrollView>

      <View style={styles.footer}>
        {error && <FieldMessage text={error} />}
        <PrimaryButton
          label="Opslaan"
          onPress={save}
          loading={saving}
          disabled={
            !valid ||
            (field === 'goals' && goals.length === 0) ||
            (field === 'experience' && !experience) ||
            (field === 'weekly-goal' && !weeklyGoal)
          }
        />
        {field === 'age' && (
          <PrimaryButton label="Liever niet zeggen" variant="plain" onPress={() => { setAge(null); setValid(true); }} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  glow: { position: 'absolute', top: 0, left: 0, right: 0, height: space[12] * 7 },
  topBar: { paddingHorizontal: layout.screenMargin, paddingTop: space[2], alignItems: 'flex-start' },
  content: { flexGrow: 1, padding: layout.screenMargin, paddingTop: space[4] },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
