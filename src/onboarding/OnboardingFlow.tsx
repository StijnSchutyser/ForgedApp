import { ChevronLeft } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../auth/AuthProvider';
import { nameFromLogin } from '../auth/loginName';
import Glow from '../components/Glow';
import PrimaryButton from '../components/PrimaryButton';
import { saveOnboarding } from '../profile/profileApi';
import type { ExperienceLevel, GoalKey, UnitSystem } from '../profile/types';
import { FieldMessage } from '../components/TextField';
import { Icon } from '../design-system/Icon';
import { colors, layout, radius, space, touch } from '../design-system/theme';
import AgeStep from './steps/AgeStep';
import BodyStep from './steps/BodyStep';
import ExperienceStep from './steps/ExperienceStep';
import GenderStep, { type GenderChoice } from './steps/GenderStep';
import GoalsStep from './steps/GoalsStep';
import NameStep from './steps/NameStep';
import WeeklyGoalStep from './steps/WeeklyGoalStep';

type StepKey = 'name' | 'goals' | 'experience' | 'weeklyGoal' | 'gender' | 'age' | 'body';

const STEPS: StepKey[] = ['goals', 'experience', 'weeklyGoal', 'gender', 'age', 'body'];
/** Nobody has to share these: they can be skipped. */
const OPTIONAL: StepKey[] = ['gender', 'age', 'body'];

// Starting points for the rulers, so users only have to nudge them.
const DEFAULT_BODY = {
  female: { heightCm: 166, weightKg: 65 },
  male: { heightCm: 179, weightKg: 80 },
  unspecified: { heightCm: 172, weightKg: 72 },
};

type Props = { onFinished: () => Promise<void> };

/**
 * First-login questions, saved to Supabase at the end: name (only when the login didn't pass it),
 * goals, experience and days a week, then the optional gender, age and height/weight.
 */
export default function OnboardingFlow({ onFinished }: Props) {
  const { session } = useAuth();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [step, setStep] = useState(0);

  const [name, setName] = useState(() => nameFromLogin(session?.user));
  // Decided once at the start, so the step doesn't disappear while someone is typing.
  const [steps] = useState<StepKey[]>(() => (name.firstName && name.lastName ? STEPS : ['name', ...STEPS]));

  const [gender, setGender] = useState<GenderChoice>(undefined);
  const [age, setAge] = useState<number | null>(null);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [heightCm, setHeightCm] = useState<number | null>(null);
  const [weightKg, setWeightKg] = useState<number | null>(null);
  const [experience, setExperience] = useState<ExperienceLevel | null>(null);
  const [goals, setGoals] = useState<GoalKey[]>([]);
  const [weeklyGoal, setWeeklyGoal] = useState<number | null>(null);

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

  /** `skipped` = leave the last question empty, whatever was filled in. */
  async function finish(skipped = false) {
    if (!session || !weeklyGoal) return;
    setSaving(true);
    setError(null);
    try {
      await saveOnboarding(session.user.id, {
        ...name,
        gender: gender === 'female' || gender === 'male' ? gender : null,
        age,
        heightCm: skipped ? null : heightCm,
        weightKg: skipped ? null : weightKg,
        unitSystem,
        experience,
        goals,
        weeklyGoal,
      });
      await onFinished();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Opslaan mislukt. Probeer het opnieuw.');
      setSaving(false);
    }
  }

  const current = steps[step];
  const isLast = step === steps.length - 1;
  const answered: Record<StepKey, boolean> = {
    name: name.firstName.trim() !== '' && name.lastName.trim() !== '',
    goals: goals.length > 0,
    experience: experience !== null,
    weeklyGoal: weeklyGoal !== null,
    gender: gender !== undefined,
    age: age !== null,
    body: heightCm !== null || weightKg !== null,
  };

  function next() {
    if (isLast) finish();
    else goTo(step + 1);
  }

  function skip() {
    if (current === 'gender') setGender(undefined);
    if (current === 'age') setAge(null);
    if (current === 'body') {
      setHeightCm(null);
      setWeightKg(null);
    }
    if (isLast) finish(true);
    else goTo(step + 1);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.glow}>
        <Glow tone="quiet" />
      </View>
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
          accessibilityLabel={`Stap ${step + 1} van ${steps.length}`}
        >
          {Array.from({ length: steps.length }, (_, i) => (
            <View key={i} style={[styles.progressSegment, i <= step && styles.progressSegmentDone]} />
          ))}
        </View>
        <View style={styles.backButton} />
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {current === 'name' && (
            <NameStep value={name} onChange={setName} onDone={() => answered.name && next()} />
          )}
          {current === 'goals' && <GoalsStep value={goals} onChange={setGoals} />}
          {current === 'experience' && <ExperienceStep value={experience} onChange={setExperience} />}
          {current === 'weeklyGoal' && <WeeklyGoalStep value={weeklyGoal} onChange={setWeeklyGoal} />}
          {current === 'gender' && <GenderStep value={gender} onChange={setGender} canDecline={false} />}
          {current === 'age' && <AgeStep value={age} onChange={setAge} />}
          {current === 'body' && (
            <BodyStep
              unitSystem={unitSystem}
              onUnitSystemChange={setUnitSystem}
              heightCm={heightCm}
              onHeightChange={setHeightCm}
              weightKg={weightKg}
              onWeightChange={setWeightKg}
              start={DEFAULT_BODY[gender ?? 'unspecified']}
            />
          )}
        </ScrollView>

        <View style={styles.footer}>
          {error && <FieldMessage text={error} />}
          <PrimaryButton
            label={isLast ? 'Afronden' : 'Volgende'}
            onPress={next}
            disabled={!answered[current]}
            loading={saving}
          />
          {OPTIONAL.includes(current) && (
            <PrimaryButton label="Overslaan" variant="plain" onPress={skip} disabled={saving} />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  flex: { flex: 1 },
  glow: { position: 'absolute', top: 0, left: 0, right: 0, height: space[12] * 7 },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space[2], paddingTop: space[2], gap: space[2] },
  backButton: { width: touch.ios, height: touch.ios, alignItems: 'center', justifyContent: 'center' },
  hidden: { opacity: 0 },
  progress: { flex: 1, flexDirection: 'row', gap: space[1] },
  progressSegment: { flex: 1, height: space[1], borderRadius: radius.pill, backgroundColor: colors.ring },
  progressSegmentDone: { backgroundColor: colors.brandPrimary },
  content: { flexGrow: 1, padding: layout.screenMargin, paddingTop: space[8] },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
