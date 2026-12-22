import { ChevronLeft } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../auth/AuthProvider';
import PrimaryButton from '../components/PrimaryButton';
import { saveOnboarding } from '../profile/profileApi';
import type { ExperienceLevel, GoalKey, UnitSystem } from '../profile/types';
import { FieldMessage } from '../components/TextField';
import { Icon } from '../design-system/Icon';
import { colors, layout, radius, space, touch } from '../design-system/theme';
import AgeStep from './steps/AgeStep';
import BodyStep from './steps/BodyStep';
import ConnectStep from './steps/ConnectStep';
import ExperienceStep from './steps/ExperienceStep';
import GenderStep, { type GenderChoice } from './steps/GenderStep';
import GoalsStep from './steps/GoalsStep';

const STEP_COUNT = 6;

// Starting points for the rulers, so users only have to nudge them.
const DEFAULT_BODY = {
  female: { heightCm: 166, weightKg: 65 },
  male: { heightCm: 179, weightKg: 80 },
  unspecified: { heightCm: 172, weightKg: 72 },
};

type Props = { onFinished: () => Promise<void> };

/** First-login questions: gender, age, height/weight, experience, goals and connected apps. Saved to Supabase at the end. */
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
  const [experience, setExperience] = useState<ExperienceLevel | null>(null);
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
        experience,
        goals,
      });
      await onFinished();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Opslaan mislukt. Probeer het opnieuw.');
      setSaving(false);
    }
  }

  const isLast = step === STEP_COUNT - 1;
  const canContinue =
    (step === 0 && gender !== undefined) ||
    step === 1 ||
    step === 2 ||
    (step === 3 && experience !== null) ||
    (step === 4 && goals.length > 0) ||
    isLast; // connecting apps is optional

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
          <Icon icon={ChevronLeft} color={colors.textPrimary} />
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
        {step === 3 && <ExperienceStep value={experience} onChange={setExperience} />}
        {step === 4 && <GoalsStep value={goals} onChange={setGoals} />}
        {step === 5 && <ConnectStep />}
      </ScrollView>

      <View style={styles.footer}>
        {error && <FieldMessage text={error} />}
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
          <PrimaryButton
            label="Liever niet zeggen"
            variant="plain"
            onPress={() => {
              setAgeSkipped(true);
              goTo(step + 1);
            }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space[2], paddingTop: space[2], gap: space[2] },
  backButton: { width: touch.ios, height: touch.ios, alignItems: 'center', justifyContent: 'center' },
  hidden: { opacity: 0 },
  progress: { flex: 1, flexDirection: 'row', gap: space[1] },
  progressSegment: { flex: 1, height: space[1], borderRadius: radius.pill, backgroundColor: colors.surfaceRaised },
  progressSegmentDone: { backgroundColor: colors.brandPrimary },
  content: { flexGrow: 1, padding: layout.screenMargin, paddingTop: space[8] },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
