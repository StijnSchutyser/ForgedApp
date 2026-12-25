import { useState } from 'react';
import { View, StyleSheet } from 'react-native';

import OptionCard from '../components/OptionCard';
import PrimaryButton from '../components/PrimaryButton';
import SegmentedControl from '../components/SegmentedControl';
import TextField from '../components/TextField';
import { space } from '../design-system/theme';
import type { Trainer } from '../pro/types';
import { EMPTY_REVIEW } from './answers';
import QuestionPage, { Question } from './QuestionPage';
import ScoreScale from './ScoreScale';
import ShareCard from './ShareCard';
import { ANSWER_MAX, EFFORT_MAX, ENERGY_MAX, OPEN_QUESTIONS, RESULTS, type ReviewDraft } from './types';

type Props = {
  value: ReviewDraft | undefined;
  onChange: (value: ReviewDraft) => void;
  trainers: Trainer[];
  shared: boolean;
  onShare: (shared: boolean) => void;
  onSave: () => void;
  onSkip: () => void;
  /** Back to the sets, for who finished too early. */
  onBack: () => void;
  saving: boolean;
  error: string | null;
};

/** Pain has a question of its own. */
const MORE_QUESTIONS = OPEN_QUESTIONS.filter(({ key }) => key !== 'pain');

/**
 * The questions after a workout, and whether the trainer may see it. First only what a trainer has to
 * know; the rest comes for who wants to tell more.
 */
export default function ReviewForm({
  value = EMPTY_REVIEW,
  onChange,
  trainers,
  shared,
  onShare,
  onSave,
  onSkip,
  onBack,
  saving,
  error,
}: Props) {
  const set = (change: Partial<ReviewDraft>) => onChange({ ...value, ...change });
  // Someone who was filling this in before that question existed only typed where it hurt.
  const hadPain = value.hadPain ?? (value.pain.trim() ? true : null);
  const [more, setMore] = useState(() => value.energy !== null || MORE_QUESTIONS.some(({ key }) => !!value[key]));

  return (
    <QuestionPage
      title="Hoe ging het?"
      intro="Je sets zijn binnen. Vertel nog even hoe de workout verliep."
      action="Workout bewaren"
      onAction={onSave}
      onSkip={onSkip}
      saving={saving}
      error={error}
    >
      <Question label="Hoe verliep de workout?">
        <View style={styles.options} accessibilityRole="radiogroup">
          {RESULTS.map(({ key, label }) => (
            <OptionCard
              key={key}
              label={label}
              selected={value.result === key}
              onPress={() => set({ result: value.result === key ? null : key })}
            />
          ))}
        </View>
      </Question>

      <Question label="Hoe zwaar was de workout in het geheel?" hint="5 = stevig, maar goed te doen">
        <ScoreScale
          label="Hoe zwaar was de workout in het geheel?"
          max={EFFORT_MAX}
          value={value.effort}
          onChange={(effort) => set({ effort })}
          low="heel licht"
          high="alles gegeven"
        />
      </Question>

      <Question label="Had je pijn of ongemak?">
        <SegmentedControl<'yes' | 'no' | ''>
          options={[
            { value: 'no', label: 'Nee' },
            { value: 'yes', label: 'Ja' },
          ]}
          value={hadPain === null ? '' : hadPain ? 'yes' : 'no'}
          onChange={(choice) => set({ hadPain: choice === 'yes' })}
          accent
        />
        {hadPain && (
          <TextField
            label="Waar, en bij welke oefening?"
            value={value.pain}
            onChangeText={(pain) => set({ hadPain: true, pain })}
            maxLength={ANSWER_MAX}
            multiline
          />
        )}
      </Question>

      {more ? (
        <>
          <Question label="Hoeveel energie heb je nu nog?">
            <ScoreScale
              label="Hoeveel energie heb je nu nog?"
              max={ENERGY_MAX}
              value={value.energy}
              onChange={(energy) => set({ energy })}
              low="leeg"
              high="topfit"
            />
          </Question>
          <View style={styles.open}>
            {MORE_QUESTIONS.map(({ key, label }) => (
              <TextField
                key={key}
                label={label}
                value={value[key]}
                onChangeText={(text) => set({ [key]: text })}
                maxLength={ANSWER_MAX}
                multiline
              />
            ))}
          </View>
        </>
      ) : (
        <PrimaryButton label="Meer vertellen of iets vragen" variant="secondary" onPress={() => setMore(true)} />
      )}

      {/* Empty when the link ended during the workout. */}
      {trainers.length > 0 && <ShareCard trainers={trainers} shared={shared} onChange={onShare} />}
      <PrimaryButton label="Terug naar je sets" variant="secondary" onPress={onBack} disabled={saving} />
    </QuestionPage>
  );
}

const styles = StyleSheet.create({
  options: { gap: space[2] },
  open: { gap: space[4] },
});
