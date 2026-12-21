import { StyleSheet, Text, View } from 'react-native';

import RulerPicker from '../../components/RulerPicker';
import { colors, space, typography } from '../../design-system/theme';
import StepHeader from '../StepHeader';

export const MIN_AGE = 13;
export const MAX_AGE = 100;

type Props = { value: number; onChange: (value: number) => void };

export default function AgeStep({ value, onChange }: Props) {
  return (
    <View style={styles.container}>
      <StepHeader
        title="Hoe oud ben je?"
        subtitle="Je leeftijd helpt ons je hartslagzones en herstel in te schatten. Alleen jij ziet het."
      />
      <View style={styles.valueRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={styles.value} maxFontSizeMultiplier={1.3}>{value}</Text>
        <Text style={styles.unit}>jaar</Text>
      </View>
      <RulerPicker
        min={MIN_AGE}
        max={MAX_AGE}
        step={1}
        majorEvery={5}
        value={value}
        onChange={onChange}
        accessibilityLabel="Leeftijd"
        accessibilityValueText={`${value} jaar`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space[8] },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: space[1], marginTop: space[6] },
  value: { ...typography.metric, color: colors.textPrimary },
  unit: { ...typography.body, color: colors.textMuted },
});
