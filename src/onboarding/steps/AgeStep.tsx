import { StyleSheet, View } from 'react-native';

import RulerPicker from '../../components/RulerPicker';
import TypedNumber from '../../components/TypedNumber';
import { space } from '../../design-system/theme';
import { AGE } from '../limits';
import StepHeader from '../StepHeader';

/** Where the ruler starts while no age is given. */
const START_AGE = 30;

type Props = {
  /** null = not given: the field shows a dash. */
  value: number | null;
  onChange: (value: number | null) => void;
  onValid: (valid: boolean) => void;
};

export default function AgeStep({ value, onChange, onValid }: Props) {
  return (
    <View style={styles.container}>
      <StepHeader
        title="Hoe oud ben je?"
        subtitle="Optioneel. Schuif naar je leeftijd of typ ze in. Alleen jij ziet het, en een Personal Trainer die je zelf koppelt."
      />
      <TypedNumber look="hero" label="Leeftijd" unit="jaar" {...AGE} value={value} onChange={onChange} onValid={onValid} />
      <RulerPicker
        {...AGE}
        step={1}
        majorEvery={5}
        value={value ?? START_AGE}
        onChange={onChange}
        accessibilityLabel="Leeftijd"
        accessibilityValueText={value === null ? 'Niet ingevuld' : `${value} jaar`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space[8] },
});
