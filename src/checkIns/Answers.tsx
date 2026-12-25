import { StyleSheet, Text, View } from 'react-native';

import { ListRow, ListSection } from '../components/List';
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
  return (
    <>
      {checkIn && (
        <ListSection title="Check-in vóór de workout">
          {checkIn.feelings.length > 0 && (
            <TextAnswer
              question="Gevoel bij aankomst"
              answer={FEELINGS.filter((f) => checkIn.feelings.includes(f.key))
                .map((f) => (f.key === 'pain' && checkIn.pain_where ? `${f.label}: ${checkIn.pain_where}` : f.label))
                .join('\n')}
            />
          )}
          {checkIn.energy !== null && <ListRow label="Energie" value={`${checkIn.energy} op ${ENERGY_MAX}`} />}
          {checkIn.sleep_hours !== null && (
            <ListRow label="Slaap" value={`${String(checkIn.sleep_hours).replace('.', ',')} uur`} />
          )}
          {checkIn.ate !== null && <ListRow label="Gegeten vooraf" value={checkIn.ate ? 'Ja' : 'Nee'} />}
        </ListSection>
      )}
      {review && (
        <ListSection title="Na de workout">
          {review.result !== null && (
            <TextAnswer question="Verloop" answer={RESULTS.find((r) => r.key === review.result)?.label ?? ''} />
          )}
          {review.effort !== null && <ListRow label="Zwaarte" value={`${review.effort} op ${EFFORT_MAX}`} />}
          {review.energy !== null && <ListRow label="Energie erna" value={`${review.energy} op ${ENERGY_MAX}`} />}
          {OPEN_QUESTIONS.map(
            ({ key, label }) => review[key] !== null && <TextAnswer key={key} question={label} answer={review[key]} />,
          )}
        </ListSection>
      )}
    </>
  );
}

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
