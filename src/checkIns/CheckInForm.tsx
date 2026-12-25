import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Chip, { ChipGroup } from '../components/Chip';
import NumberField from '../components/NumberField';
import SegmentedControl from '../components/SegmentedControl';
import TextField, { FieldMessage } from '../components/TextField';
import { colors, space, typography } from '../design-system/theme';
import type { Trainer } from '../pro/types';
import { EMPTY_CHECK_IN, parseSleep } from './answers';
import QuestionPage, { Question } from './QuestionPage';
import ScoreScale from './ScoreScale';
import { trainersText } from './trainers';
import { ANSWER_MAX, ENERGY_MAX, FEELINGS, type CheckInDraft, type Feeling } from './types';

type Props = {
  value: CheckInDraft | undefined;
  onChange: (value: CheckInDraft) => void;
  trainers: Trainer[];
  onStart: () => void;
  onSkip: () => void;
};

/** The questions before a workout. */
export default function CheckInForm({ value = EMPTY_CHECK_IN, onChange, trainers, onStart, onSkip }: Props) {
  const [checked, setChecked] = useState(false);
  const badSleep = !!value.sleep.trim() && parseSleep(value.sleep) === null;
  const set = (change: Partial<CheckInDraft>) => onChange({ ...value, ...change });

  function toggle(feeling: Feeling) {
    const { feelings } = value;
    set({ feelings: feelings.includes(feeling) ? feelings.filter((f) => f !== feeling) : [...feelings, feeling] });
  }

  return (
    <QuestionPage
      title="Hoe kom je binnen vandaag?"
      intro={`${trainersText(trainers)} ziet je antwoorden, tenzij je deze workout op het einde niet deelt.`}
      action="Workout starten"
      onAction={() => (badSleep ? setChecked(true) : onStart())}
      onSkip={onSkip}
    >
      <Question label="Hoe voel je je?" hint="Meerdere antwoorden mogen">
        <ChipGroup>
          {FEELINGS.map(({ key, label }) => (
            <Chip key={key} label={label} selected={value.feelings.includes(key)} onPress={() => toggle(key)} />
          ))}
        </ChipGroup>
        {value.feelings.includes('pain') && (
          <TextField
            label="Waar heb je last?"
            value={value.pain_where}
            onChangeText={(pain_where) => set({ pain_where })}
            maxLength={ANSWER_MAX}
          />
        )}
      </Question>

      <Question label="Hoeveel energie heb je?">
        <ScoreScale
          label="Hoeveel energie heb je?"
          max={ENERGY_MAX}
          value={value.energy}
          onChange={(energy) => set({ energy })}
          low="leeg"
          high="topfit"
        />
      </Question>

      <Question label="Hoeveel uren sliep je vannacht?">
        <View style={styles.sleep}>
          <NumberField
            style={styles.sleepField}
            label="Uren slaap vannacht"
            value={value.sleep}
            placeholder=""
            decimal
            maxLength={5}
            onChangeText={(sleep) => set({ sleep })}
          />
          <Text style={styles.unit}>uur</Text>
        </View>
        {checked && badSleep && <FieldMessage text="Vul een getal van 0 tot 24 in, bijvoorbeeld 7,5." />}
      </Question>

      <Question label="Heb je in de laatste 2 à 3 uur gegeten?">
        <SegmentedControl<'yes' | 'no' | ''>
          options={[
            { value: 'yes', label: 'Ja' },
            { value: 'no', label: 'Nee' },
          ]}
          value={value.ate === null ? '' : value.ate ? 'yes' : 'no'}
          onChange={(choice) => set({ ate: choice === 'yes' })}
          accent
        />
      </Question>
    </QuestionPage>
  );
}

const styles = StyleSheet.create({
  sleep: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  sleepField: { width: space[12] * 2 },
  unit: { ...typography.body, color: colors.textMuted },
});
