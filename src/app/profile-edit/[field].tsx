import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../../auth/AuthProvider';
import PrimaryButton from '../../components/PrimaryButton';
import AgeStep from '../../onboarding/steps/AgeStep';
import BodyStep from '../../onboarding/steps/BodyStep';
import GenderStep, { type GenderChoice } from '../../onboarding/steps/GenderStep';
import GoalsStep from '../../onboarding/steps/GoalsStep';
import { updateProfile } from '../../profile/profileApi';
import { useProfile } from '../../profile/ProfileProvider';
import type { Profile, ProfileUpdate } from '../../profile/types';
import { colors } from '../../theme';

type Field = 'gender' | 'age' | 'body' | 'goals';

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
      case 'goals':
        return { goals };
    }
  }

  async function save() {
    if (!session) return;
    setSaving(true);
    setError(null);
    try {
      await updateProfile(session.user.id, changes());
      await refresh();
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
          hitSlop={12}
        >
          <Ionicons name="close" size={26} color={colors.text} />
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
        {field === 'goals' && <GoalsStep value={goals} onChange={setGoals} />}
      </ScrollView>

      <View style={styles.footer}>
        {error && <Text style={styles.error}>{error}</Text>}
        <PrimaryButton
          label="Opslaan"
          onPress={save}
          loading={saving}
          disabled={field === 'goals' && goals.length === 0}
        />
        {field === 'age' && (
          <Pressable
            accessibilityRole="button"
            onPress={() => setAgeUnspecified(true)}
            hitSlop={8}
          >
            <Text style={styles.skip}>Liever niet zeggen</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  topBar: { paddingHorizontal: 16, paddingTop: 8, alignItems: 'flex-start' },
  content: { flexGrow: 1, padding: 24, paddingTop: 16 },
  gap: { gap: 16 },
  note: { textAlign: 'center', fontSize: 14, color: colors.textMuted },
  footer: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 8, gap: 14 },
  error: { color: colors.error, fontSize: 14, textAlign: 'center' },
  skip: { textAlign: 'center', fontSize: 15, fontWeight: '600', color: colors.textMuted },
});
