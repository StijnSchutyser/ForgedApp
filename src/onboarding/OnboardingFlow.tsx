import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../auth/AuthProvider';
import PrimaryButton from '../components/PrimaryButton';
import { saveOnboarding } from '../profile/profileApi';
import type { GoalKey, UnitSystem } from '../profile/types';
import { colors } from '../theme';
import AgeStep from './steps/AgeStep';
import BodyStep from './steps/BodyStep';
import GenderStep, { type GenderChoice } from './steps/GenderStep';
import GoalsStep from './steps/GoalsStep';

const STEP_COUNT = 4;

// Starting points for the rulers, so users only have to nudge them.
const DEFAULT_BODY = {
  female: { heightCm: 166, weightKg: 65 },
  male: { heightCm: 179, weightKg: 80 },
  unspecified: { heightCm: 172, weightKg: 72 },
};

type Props = { onFinished: () => Promise<void> };

/** First-login questions: gender, age, height/weight and goals. Saved to Supabase at the end. */
export default function OnboardingFlow({ onFinished }: Props) {
  const { session } = useAuth();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [step, setStep] = useState(0);

  const [gender, setGender] = useState<GenderChoice>(undefined);
  const [age, setAge] = useState(30);
  const [ageSkipped, setAgeSkipped] = useState(false);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [heightCm, setHeightCm] = useState(DEFAULT_BODY.unspecified.heightCm);
  const [weightKg, setWeightKg] = useState(DEFAULT_BODY.unspecified.weightKg);
  const [bodyTouched, setBodyTouched] = useState(false);
  const [weightUnknown, setWeightUnknown] = useState(false);
  const [goals, setGoals] = useState<GoalKey[]>([]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function goTo(next: number) {
    setError(null);
    setStep(next);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }

  // Android back button goes to the previous step instead of closing the app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step === 0) return false;
      goTo(step - 1);
      return true;
    });
    return () => sub.remove();
  }, [step]);

  function chooseGender(choice: GenderChoice) {
    setGender(choice);
    if (choice && !bodyTouched) {
      setHeightCm(DEFAULT_BODY[choice].heightCm);
      setWeightKg(DEFAULT_BODY[choice].weightKg);
    }
  }

  async function finish() {
    if (!session) return;
    setSaving(true);
    setError(null);
    try {
      await saveOnboarding(session.user.id, {
        gender: gender === 'female' || gender === 'male' ? gender : null,
        age: ageSkipped ? null : age,
        heightCm,
        weightKg: weightUnknown ? null : weightKg,
        unitSystem,
        goals,
      });
      await onFinished();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Opslaan mislukt. Probeer het opnieuw.');
      setSaving(false);
    }
  }

  const isLast = step === STEP_COUNT - 1;
  const canContinue = (step === 0 && gender !== undefined) || step === 1 || step === 2 || (isLast && goals.length > 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Vorige stap"
          onPress={() => goTo(step - 1)}
          disabled={step === 0 || saving}
          hitSlop={12}
          accessibilityElementsHidden={step === 0}
          importantForAccessibility={step === 0 ? 'no-hide-descendants' : 'auto'}
          style={[styles.backButton, step === 0 && styles.hidden]}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
        <View
          style={styles.progress}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Stap ${step + 1} van ${STEP_COUNT}`}
        >
          {Array.from({ length: STEP_COUNT }, (_, i) => (
            <View key={i} style={[styles.progressSegment, i <= step && styles.progressSegmentDone]} />
          ))}
        </View>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {step === 0 && <GenderStep value={gender} onChange={chooseGender} />}
        {step === 1 && (
          <AgeStep
            value={age}
            onChange={(v) => {
              setAge(v);
              setAgeSkipped(false);
            }}
          />
        )}
        {step === 2 && (
          <BodyStep
            unitSystem={unitSystem}
            onUnitSystemChange={setUnitSystem}
            heightCm={heightCm}
            onHeightChange={(cm) => {
              setHeightCm(cm);
              setBodyTouched(true);
            }}
            weightKg={weightKg}
            onWeightChange={(kg) => {
              setWeightKg(kg);
              setBodyTouched(true);
            }}
            weightUnknown={weightUnknown}
            onWeightUnknownChange={setWeightUnknown}
          />
        )}
        {step === 3 && <GoalsStep value={goals} onChange={setGoals} />}
      </ScrollView>

      <View style={styles.footer}>
        {error && <Text style={styles.error}>{error}</Text>}
        <PrimaryButton
          label={isLast ? 'Afronden' : 'Volgende'}
          onPress={() => {
            if (step === 1) setAgeSkipped(false);
            if (isLast) finish();
            else goTo(step + 1);
          }}
          disabled={!canContinue}
          loading={saving}
        />
        {step === 1 && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setAgeSkipped(true);
              goTo(step + 1);
            }}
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
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 8, gap: 8 },
  backButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  hidden: { opacity: 0 },
  progress: { flex: 1, flexDirection: 'row', gap: 6 },
  progressSegment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
  progressSegmentDone: { backgroundColor: colors.primary },
  content: { flexGrow: 1, padding: 24, paddingTop: 40 },
  footer: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 8, gap: 14 },
  error: { color: colors.error, fontSize: 14, textAlign: 'center' },
  skip: { textAlign: 'center', fontSize: 15, fontWeight: '600', color: colors.textMuted },
});
