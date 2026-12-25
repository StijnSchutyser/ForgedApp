import { ClipboardList } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { openActionSheet } from '../components/ActionSheet';
import PrimaryButton from '../components/PrimaryButton';
import { FieldMessage } from '../components/TextField';
import { colors, layout, radius, space, typography } from '../design-system/theme';
import { clearFormDraft, readFormDraft, saveFormDraft } from './formDraft';
import { useForms } from './FormsProvider';
import QuestionField from './QuestionField';
import { openQuestions, tidyAnswers, type Answer, type Answers, type Form } from './questions';
import { errorText } from '../lib/errors';

type Props = {
  form: Form;
  userId: string;
  /** What to start from: the answers sent before, or what the profile already knows. */
  initial: Answers;
  /** Who will see the answers. */
  trainer: string;
  onSent: () => void;
};

const countText = (open: number) => (open === 1 ? '1 vraag' : `${open} vragen`);

/** Filling in a form, part by part. Every answer is kept on the device until the form is sent. */
export default function FormFill({ form, userId, initial, trainer, onSent }: Props) {
  const { send: sendForm } = useForms();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [draft] = useState(() => readFormDraft(userId, form.key));
  const [answers, setAnswers] = useState<Answers>(draft?.answers ?? initial);
  const [step, setStep] = useState(Math.min(draft?.step ?? 0, form.sections.length - 1));
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const section = form.sections[step];
  const last = step === form.sections.length - 1;
  const open = openQuestions(form, answers);

  function answer(id: string, value: Answer) {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    saveFormDraft(userId, form.key, { answers: next, step });
  }

  function goTo(next: number) {
    setError(null);
    setStep(next);
    saveFormDraft(userId, form.key, { answers, step: next });
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }

  // Android's back button goes to the previous part instead of closing the form.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step === 0) return false;
      goTo(step - 1);
      return true;
    });
    return () => sub.remove();
  });

  async function send() {
    setSending(true);
    setError(null);
    try {
      await sendForm(form.key, tidyAnswers(form, answers));
      clearFormDraft(userId, form.key);
      onSent();
    } catch (e) {
      setError(errorText(e, 'Versturen is niet gelukt. Probeer het opnieuw.'));
      setSending(false);
    }
  }

  function confirmSend() {
    if (open === 0) return void send();
    openActionSheet({
      icon: ClipboardList,
      title: `Nog ${countText(open)} niet ingevuld`,
      body: 'Je kan het formulier zo versturen. Aanvullen kan later ook nog, via je profiel.',
      actions: [{ label: 'Zo versturen', onPress: send }],
      cancel: 'Verder invullen',
    });
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      {form.sections.length > 1 && (
        <View
          style={styles.progress}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Deel ${step + 1} van ${form.sections.length}`}
        >
          {form.sections.map((s, i) => (
            <View key={s.title} style={[styles.segment, i <= step && styles.segmentDone]} />
          ))}
        </View>
      )}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {step === 0 && (
          <View style={styles.intro}>
            {form.intro.map((paragraph) => (
              <Text key={paragraph} style={styles.body}>
                {paragraph}
              </Text>
            ))}
            <Text style={styles.body}>Alleen jij en {trainer} zien je antwoorden.</Text>
          </View>
        )}
        <View style={styles.heading}>
          {form.sections.length > 1 && (
            <Text style={styles.eyebrow}>
              Deel {step + 1} van {form.sections.length}
            </Text>
          )}
          <Text style={styles.title} accessibilityRole="header">
            {section.title}
          </Text>
        </View>
        {section.questions.map((question, i) => (
          <QuestionField
            key={question.id}
            question={question}
            number={form.complete ? i + 1 : undefined}
            value={answers[question.id]}
            onChange={(value) => answer(question.id, value)}
          />
        ))}
      </ScrollView>

      <View style={styles.footer}>
        {error && <FieldMessage text={error} />}
        {last && form.complete && open > 0 && (
          <Text style={styles.hint}>Beantwoord nog {countText(open)} om te versturen</Text>
        )}
        <View style={styles.buttons}>
          {step > 0 && (
            <View style={styles.button}>
              <PrimaryButton label="Vorige" variant="secondary" onPress={() => goTo(step - 1)} disabled={sending} />
            </View>
          )}
          <View style={styles.button}>
            {last ? (
              <PrimaryButton
                label="Versturen"
                onPress={confirmSend}
                loading={sending}
                disabled={form.complete && open > 0}
              />
            ) : (
              <PrimaryButton label="Volgende" onPress={() => goTo(step + 1)} />
            )}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  progress: { flexDirection: 'row', gap: space[1], paddingHorizontal: layout.screenMargin, paddingVertical: space[2] },
  segment: { flex: 1, height: space[1], borderRadius: radius.pill, backgroundColor: colors.ring },
  segmentDone: { backgroundColor: colors.brandPrimary },
  content: { padding: layout.screenMargin, gap: layout.cardGap },
  intro: { gap: space[3], paddingBottom: space[2] },
  body: { ...typography.body, color: colors.textSecondary },
  heading: { gap: space[1] },
  eyebrow: { ...typography.eyebrow, color: colors.textMuted },
  title: { ...typography.title, color: colors.textPrimary },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
  hint: { ...typography.label, color: colors.textMuted, textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: space[3] },
  button: { flex: 1 },
});
