import { StyleSheet, Text, View } from 'react-native';

import { ListSection } from '../components/List';
import { colors, space, typography } from '../design-system/theme';
import {
  EFFORT_MAX,
  ENERGY_MAX,
  FEELINGS,
  OPEN_QUESTIONS,
  RESULTS,
  type CheckIn,
  type Review,
} from './types';

/** The answers around a saved workout, to read. Shows only what was filled in. */
export default function Answers({ checkIn, review }: { checkIn?: CheckIn | null; review?: Review | null }) {
  const before = line([
    checkIn && checkIn.energy !== null && `Energie ${checkIn.energy} op ${ENERGY_MAX}`,
    checkIn && checkIn.sleep_hours !== null && `${String(checkIn.sleep_hours).replace('.', ',')} uur geslapen`,
    checkIn && checkIn.ate !== null && (checkIn.ate ? 'Gegeten' : 'Niet gegeten'),
  ]);
  const after = line([
    review && review.effort !== null && `Zwaarte ${review.effort} op ${EFFORT_MAX}`,
    review && review.energy !== null && `Energie ${review.energy} op ${ENERGY_MAX}`,
  ]);
  return (
    <>
      {checkIn && (
        <ListSection title="Check-in vóór de workout" large>
          {checkIn.feelings.length > 0 && (
            <TextAnswer
              question="Gevoel bij aankomst"
              answer={FEELINGS.filter((f) => checkIn.feelings.includes(f.key))
                .map((f) => (f.key === 'pain' && checkIn.pain_where ? `${f.label}: ${checkIn.pain_where}` : f.label))
                .join('\n')}
            />
          )}
          {before && <TextAnswer question="Energie, slaap en eten" answer={before} />}
        </ListSection>
      )}
      {review && (
        <ListSection title="Na de workout" large>
          {review.result !== null && (
            <TextAnswer question="Verloop" answer={RESULTS.find((r) => r.key === review.result)?.label ?? ''} />
          )}
          {after && <TextAnswer question="Zwaarte en energie" answer={after} />}
          {OPEN_QUESTIONS.map(
            ({ key, label }) => review[key] !== null && <TextAnswer key={key} question={label} answer={review[key]} />,
          )}
        </ListSection>
      )}
    </>
  );
}

/** Short answers on one line, so the exercises stay close to the top. */
const line = (parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' · ');

/** An answer that needs the whole width. */
function TextAnswer({ question, answer }: { question: string; answer: string }) {
  return (
    <View style={styles.answer} accessible>
      <Text style={styles.question}>{question}</Text>
      <Text style={styles.text}>{answer}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  answer: { gap: space[1], paddingHorizontal: space[4], paddingVertical: space[3] },
  question: { ...typography.label, color: colors.textMuted },
  text: { ...typography.body, color: colors.textPrimary },
});
