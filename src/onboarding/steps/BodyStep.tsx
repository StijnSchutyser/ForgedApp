import { Pressable, StyleSheet, Text, View } from 'react-native';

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
  /** null = not given: the ruler shows a dash until the user moves it. */
  heightCm: number | null;
  onHeightChange: (cm: number | null) => void;
  weightKg: number | null;
  onWeightChange: (kg: number | null) => void;
  /** Where the rulers start while nothing is given. */
  start?: { heightCm: number; weightKg: number };
};

const START = { heightCm: 172, weightKg: 72 };

export default function BodyStep(props: Props) {
  const { unitSystem, start = START } = props;
  const hasHeight = props.heightCm !== null;
  const hasWeight = props.weightKg !== null;
  const heightCm = props.heightCm ?? start.heightCm;
  const weightKg = props.weightKg ?? start.weightKg;
  const metric = unitSystem === 'metric';

  const heightText = metric ? `${Math.round(heightCm)}` : formatFeetInches(cmToInches(heightCm));
  const weightText = metric ? formatKg(weightKg) : `${kgToLb(weightKg)}`;

  return (
    <View style={styles.container}>
      <StepHeader
        title="Je lengte en gewicht"
        subtitle="Optioneel, en ongeveer is prima. Je kan dit later altijd nog aanpassen."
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
        <Text style={styles.sectionLabel}>Lengte</Text>
        <View style={styles.valueRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={[styles.value, !hasHeight && styles.valueEmpty]} maxFontSizeMultiplier={1.3}>
            {hasHeight ? heightText : '–'}
          </Text>
          {hasHeight && metric && <Text style={styles.unit}>cm</Text>}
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
            accessibilityValueText={hasHeight ? `${Math.round(heightCm)} centimeter` : EMPTY}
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
            accessibilityValueText={hasHeight ? formatFeetInches(cmToInches(heightCm)) : EMPTY}
          />
        )}
        <ClearButton label="Lengte wissen" visible={hasHeight} onPress={() => props.onHeightChange(null)} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Gewicht</Text>
        <View style={styles.valueRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={[styles.value, !hasWeight && styles.valueEmpty]} maxFontSizeMultiplier={1.3}>
            {hasWeight ? weightText : '–'}
          </Text>
          {hasWeight && <Text style={styles.unit}>{metric ? 'kg' : 'lb'}</Text>}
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
            accessibilityValueText={hasWeight ? `${formatKg(weightKg)} kilogram` : EMPTY}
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
            accessibilityValueText={hasWeight ? `${kgToLb(weightKg)} pond` : EMPTY}
          />
        )}
        <ClearButton label="Gewicht wissen" visible={hasWeight} onPress={() => props.onWeightChange(null)} />
      </View>
    </View>
  );
}

/** Read out while nothing is given. */
const EMPTY = 'Niet ingevuld';

/** Keeps its place while hidden, so the ruler doesn't jump under the user's thumb. */
function ClearButton({ label, visible, onPress }: { label: string; visible: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
      disabled={!visible}
      onPress={onPress}
      hitSlop={space[3]}
      style={({ pressed }) => [styles.clear, !visible && styles.hidden, pressed && styles.pressed]}
    >
      <Text style={styles.clearText}>Wissen</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { gap: space[6] },
  section: { gap: space[2] },
  sectionLabel: { ...typography.eyebrow, textAlign: 'center', color: colors.textMuted },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: space[1] },
  value: { ...typography.metric, color: colors.textPrimary },
  valueEmpty: { color: colors.disabledContent },
  clear: { alignSelf: 'center' },
  clearText: { ...typography.label, color: colors.textSecondary },
  hidden: { opacity: 0 },
  pressed: { opacity: 0.5 },
  unit: { ...typography.body, color: colors.textMuted },
});
