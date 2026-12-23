import { StyleSheet, Text, View } from 'react-native';

import RulerPicker from '../../components/RulerPicker';
import { colors, space, typography } from '../../design-system/theme';
import StepHeader from '../StepHeader';

export const MIN_AGE = 13;
export const MAX_AGE = 100;

/** Where the ruler starts while no age is given. */
const START_AGE = 30;

/** null = not given: the ruler shows a dash until the user moves it. */
type Props = { value: number | null; onChange: (value: number) => void };

export default function AgeStep({ value, onChange }: Props) {
  return (
    <View style={styles.container}>
      <StepHeader
        title="Hoe oud ben je?"
        subtitle="Optioneel. Schuif naar je leeftijd, of sla deze vraag over. Alleen jij ziet het, en een trainer die je zelf koppelt."
      />
      <View style={styles.valueRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={[styles.value, value === null && styles.valueEmpty]} maxFontSizeMultiplier={1.3}>
          {value ?? '–'}
        </Text>
        {value !== null && <Text style={styles.unit}>jaar</Text>}
      </View>
      <RulerPicker
        min={MIN_AGE}
        max={MAX_AGE}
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
  valueRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: space[1], marginTop: space[6] },
  value: { ...typography.metric, color: colors.textPrimary },
  valueEmpty: { color: colors.disabledContent },
  unit: { ...typography.body, color: colors.textMuted },
});
