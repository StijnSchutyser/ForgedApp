import { X } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../auth/AuthProvider';
import PrimaryButton from '../../components/PrimaryButton';
import AgeStep from '../../onboarding/steps/AgeStep';
import BodyStep from '../../onboarding/steps/BodyStep';
import ExperienceStep from '../../onboarding/steps/ExperienceStep';
import GenderStep, { type GenderChoice } from '../../onboarding/steps/GenderStep';
import GoalsStep from '../../onboarding/steps/GoalsStep';
import { experienceChange, updateProfile } from '../../profile/profileApi';
import { useProfile } from '../../profile/ProfileProvider';
import type { Profile, ProfileUpdate } from '../../profile/types';
import { FieldMessage } from '../../components/TextField';
import { Icon } from '../../design-system/Icon';
import { colors, icon, layout, space, touch, typography } from '../../design-system/theme';

type Field = 'gender' | 'age' | 'body' | 'experience' | 'goals';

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
  const [age, setAge] = useState(profile.age ?? 30);
  const [ageUnspecified, setAgeUnspecified] = useState(profile.age === null);
  const [unitSystem, setUnitSystem] = useState(profile.unit_system);
  const [heightCm, setHeightCm] = useState(profile.height_cm ?? 172);
  const [weightKg, setWeightKg] = useState(profile.weight_kg ?? 72);
  const [weightUnknown, setWeightUnknown] = useState(profile.weight_kg === null);
  const [experience, setExperience] = useState(profile.training_experience ?? null);
  const [goals, setGoals] = useState(profile.goals);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function changes(): ProfileUpdate {
    switch (field) {
      case 'gender':
        return { gender: gender === 'female' || gender === 'male' ? gender : null };
      case 'age':
        return { age: ageUnspecified ? null : age };
      case 'body':
        return { unit_system: unitSystem, height_cm: heightCm, weight_kg: weightUnknown ? null : weightKg };
      case 'experience':
        // Saving the same level again must not restart the progress towards the next one.
        return experience === profile.training_experience ? {} : experienceChange(experience);
      case 'goals':
        return { goals };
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
      setError(e instanceof Error ? e.message : 'Opslaan mislukt.');
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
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

      <ScrollView contentContainerStyle={styles.content}>
        {field === 'gender' && <GenderStep value={gender} onChange={setGender} />}
        {field === 'age' && (
          <View style={styles.gap}>
            <AgeStep
              value={age}
              onChange={(v) => {
                setAge(v);
                setAgeUnspecified(false);
              }}
            />
            {ageUnspecified && <Text style={styles.note}>Je leeftijd is nu niet opgegeven.</Text>}
          </View>
        )}
        {field === 'body' && (
          <BodyStep
            unitSystem={unitSystem}
            onUnitSystemChange={setUnitSystem}
            heightCm={heightCm}
            onHeightChange={setHeightCm}
            weightKg={weightKg}
            onWeightChange={setWeightKg}
            weightUnknown={weightUnknown}
            onWeightUnknownChange={setWeightUnknown}
          />
        )}
        {field === 'experience' && <ExperienceStep value={experience} onChange={setExperience} />}
        {field === 'goals' && <GoalsStep value={goals} onChange={setGoals} />}
      </ScrollView>

      <View style={styles.footer}>
        {error && <FieldMessage text={error} />}
        <PrimaryButton
          label="Opslaan"
          onPress={save}
          loading={saving}
          disabled={(field === 'goals' && goals.length === 0) || (field === 'experience' && !experience)}
        />
        {field === 'age' && (
          <PrimaryButton label="Liever niet zeggen" variant="plain" onPress={() => setAgeUnspecified(true)} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  topBar: { paddingHorizontal: layout.screenMargin, paddingTop: space[2], alignItems: 'flex-start' },
  content: { flexGrow: 1, padding: layout.screenMargin, paddingTop: space[4] },
  gap: { gap: space[4] },
  note: { ...typography.body, textAlign: 'center', color: colors.textMuted },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
