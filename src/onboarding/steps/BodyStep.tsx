import { StyleSheet, Text, View } from 'react-native';

import OptionCard from '../../components/OptionCard';
import RulerPicker from '../../components/RulerPicker';
import SegmentedControl from '../../components/SegmentedControl';
import type { UnitSystem } from '../../profile/types';
import { colors, space, typography } from '../../design-system/theme';
import StepHeader from '../StepHeader';
import {
  cmToInches,
  formatFeetInches,
  formatKg,
  inchesToCm,
  kgToLb,
  lbToKg,
} from '../units';

type Props = {
  unitSystem: UnitSystem;
  onUnitSystemChange: (value: UnitSystem) => void;
  heightCm: number;
  onHeightChange: (cm: number) => void;
  weightKg: number;
  onWeightChange: (kg: number) => void;
  weightUnknown: boolean;
  onWeightUnknownChange: (value: boolean) => void;
};

export default function BodyStep(props: Props) {
  const { unitSystem, heightCm, weightKg, weightUnknown } = props;
  const metric = unitSystem === 'metric';

  const heightText = metric ? `${Math.round(heightCm)}` : formatFeetInches(cmToInches(heightCm));
  const weightText = metric ? formatKg(weightKg) : `${kgToLb(weightKg)}`;

  return (
    <View style={styles.container}>
      <StepHeader
        title="Je lengte en gewicht"
        subtitle="Ongeveer is prima. Je kan dit later altijd nog aanpassen."
      />

      <SegmentedControl
        options={[
          { value: 'metric', label: "Kilo's, cm" },
          { value: 'imperial', label: 'Ponden, voet' },
        ]}
        value={unitSystem}
        onChange={props.onUnitSystemChange}
      />

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>LENGTE</Text>
        <View style={styles.valueRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={styles.value} maxFontSizeMultiplier={1.3}>{heightText}</Text>
          {metric && <Text style={styles.unit}>cm</Text>}
        </View>
        {/* The key remounts the ruler when switching units, so it starts at the right spot. */}
        {metric ? (
          <RulerPicker
            key="height-cm"
            min={120}
            max={230}
            step={1}
            majorEvery={10}
            value={Math.round(heightCm)}
            onChange={props.onHeightChange}
            accessibilityLabel="Lengte"
            accessibilityValueText={`${Math.round(heightCm)} centimeter`}
          />
        ) : (
          <RulerPicker
            key="height-in"
            min={48}
            max={90}
            step={1}
            majorEvery={12}
            value={cmToInches(heightCm)}
            onChange={(inches) => props.onHeightChange(inchesToCm(inches))}
            formatLabel={(inches) => formatFeetInches(inches)}
            accessibilityLabel="Lengte"
            accessibilityValueText={formatFeetInches(cmToInches(heightCm))}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>GEWICHT</Text>
        <View style={styles.valueRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={[styles.value, weightUnknown && styles.valueMuted]} maxFontSizeMultiplier={1.3}>
            {weightUnknown ? '–' : weightText}
          </Text>
          {!weightUnknown && <Text style={styles.unit}>{metric ? 'kg' : 'lb'}</Text>}
        </View>
        {metric ? (
          <RulerPicker
            key="weight-kg"
            min={30}
            max={250}
            step={0.5}
            majorEvery={10}
            value={weightKg}
            onChange={props.onWeightChange}
            formatLabel={(kg) => String(Math.round(kg))}
            accessibilityLabel="Gewicht"
            accessibilityValueText={`${formatKg(weightKg)} kilogram`}
            disabled={weightUnknown}
          />
        ) : (
          <RulerPicker
            key="weight-lb"
            min={66}
            max={550}
            step={1}
            majorEvery={10}
            value={kgToLb(weightKg)}
            onChange={(lb) => props.onWeightChange(lbToKg(lb))}
            accessibilityLabel="Gewicht"
            accessibilityValueText={`${kgToLb(weightKg)} pond`}
            disabled={weightUnknown}
          />
        )}
        <OptionCard
          kind="checkbox"
          label="Ik weet mijn gewicht niet"
          selected={weightUnknown}
          onPress={() => props.onWeightUnknownChange(!weightUnknown)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space[6] },
  section: { gap: space[2] },
  sectionLabel: { ...typography.label, textAlign: 'center', color: colors.textMuted },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: space[1] },
  value: { ...typography.metric, color: colors.textPrimary },
  valueMuted: { color: colors.disabledContent },
  unit: { ...typography.body, color: colors.textMuted },
});
