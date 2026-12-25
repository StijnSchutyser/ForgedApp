import { CircleCheck, TriangleAlert } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { ListSection } from '../components/List';
import { Icon } from '../design-system/Icon';
import { colors, icon, space, surfaces, typography } from '../design-system/theme';
import type { SubmittedForm } from './formsApi';
import { ADVICE_NO, ADVICE_OVER_69, ADVICE_WAIT, ADVICE_YES, parqYesCount, yesText } from './parqAdvice';
import { answerText, FORMS } from './questions';

type Props = {
  submitted: SubmittedForm;
  /** Of the person who filled it in: the advice differs above 69. */
  age: number | null;
  /** The trainer is looking at it, not the person who filled it in. */
  forTrainer?: boolean;
};

/** A form that was sent: for the PAR-Q first the medical advice, then every question with its answer. */
export default function FormAnswers({ submitted, age, forTrainer = false }: Props) {
  const form = FORMS[submitted.form];
  const parq = submitted.form === 'parq';
  return (
    <>
      {parq && <Advice yes={parqYesCount(submitted.answers)} age={age} forTrainer={forTrainer} />}
      {form.sections.map((section) => (
        <ListSection key={section.title} title={parq ? 'Antwoorden' : section.title}>
          {section.questions.map((question) => {
            const answer = submitted.answers[question.id];
            const alert = parq && answer === true;
            return (
              <View key={question.id} style={styles.row} accessible>
                <Text style={styles.question}>{question.text}</Text>
                <View style={styles.answerRow}>
                  {alert && <Icon icon={TriangleAlert} size={icon.sizeSmall} color={colors.warning} />}
                  <Text style={[styles.answer, answer === undefined && styles.empty]}>{answerText(question, answer)}</Text>
                </View>
              </View>
            );
          })}
        </ListSection>
      ))}
    </>
  );
}

function Advice({ yes, age, forTrainer }: { yes: number; age: number | null; forTrainer: boolean }) {
  const advice = yes > 0 ? ADVICE_YES : ADVICE_NO;
  return (
    <View style={styles.card}>
      <View style={styles.status}>
        <Icon icon={yes > 0 ? TriangleAlert : CircleCheck} color={yes > 0 ? colors.warning : colors.success} />
        <Text style={styles.statusText}>{yes > 0 ? yesText(yes) : 'Alle vragen met nee beantwoord'}</Text>
      </View>
      {forTrainer && <Text style={styles.eyebrow}>Dit advies kreeg je klant</Text>}
      <Text style={styles.title} accessibilityRole="header">
        {advice.title}
      </Text>
      <Text style={styles.body}>{advice.text}</Text>
      <Points points={advice.points} />
      {age !== null && age > 69 && <Text style={styles.body}>{ADVICE_OVER_69}</Text>}
      <Text style={styles.subtitle} accessibilityRole="header">
        {ADVICE_WAIT.title}
      </Text>
      <Points points={ADVICE_WAIT.points} />
    </View>
  );
}

function Points({ points }: { points: string[] }) {
  return (
    <View style={styles.points}>
      {points.map((point) => (
        <View key={point} style={styles.point} accessible>
          <Text style={styles.body}>•</Text>
          <Text style={[styles.body, styles.pointText]}>{point}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...surfaces.card, padding: space[4], gap: space[3] },
  status: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  statusText: { ...typography.labelLg, flex: 1, color: colors.textPrimary },
  eyebrow: { ...typography.eyebrow, color: colors.textMuted },
  title: { ...typography.title, color: colors.textPrimary },
  subtitle: { ...typography.headline, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
  points: { gap: space[2] },
  point: { flexDirection: 'row', gap: space[2] },
  pointText: { flex: 1 },
  row: { gap: space[1], paddingHorizontal: space[4], paddingVertical: space[3] },
  question: { ...typography.label, color: colors.textMuted },
  answerRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  answer: { ...typography.body, flex: 1, color: colors.textPrimary },
  empty: { color: colors.textMuted },
});
