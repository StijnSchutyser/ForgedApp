import { StyleSheet, Text, View } from 'react-native';

import RulerPicker from '../../components/RulerPicker';
import SegmentedControl from '../../components/SegmentedControl';
import TypedNumber, { TypedFeet } from '../../components/TypedNumber';
import type { UnitSystem } from '../../profile/types';
import { colors, space, typography } from '../../design-system/theme';
import { HEIGHT_CM, HEIGHT_IN, WEIGHT_KG, WEIGHT_LB } from '../limits';
import StepHeader from '../StepHeader';
import {
  cmToInches,
  formatFeetInches,
  formatKg,
  inchesToCm,
  kgToLb,
  lbToKg,
} from '../units';
import { useValid } from '../useValid';

type Props = {
  unitSystem: UnitSystem;
  onUnitSystemChange: (value: UnitSystem) => void;
  /** null = not given: the field shows a dash. */
  heightCm: number | null;
  onHeightChange: (cm: number | null) => void;
  weightKg: number | null;
  onWeightChange: (kg: number | null) => void;
  onValid: (valid: boolean) => void;
};

/** Where the rulers start while nothing is given. */
const START = { heightCm: 172, weightKg: 72 };

export default function BodyStep(props: Props) {
  const { unitSystem } = props;
  const validOf = useValid(props.onValid);
  const hasHeight = props.heightCm !== null;
  const hasWeight = props.weightKg !== null;
  const heightCm = props.heightCm ?? START.heightCm;
  const weightKg = props.weightKg ?? START.weightKg;
  const metric = unitSystem === 'metric';

  return (
    <View style={styles.container}>
      <StepHeader
        title="Je lengte en gewicht"
        subtitle="Optioneel, en ongeveer is prima. Schuif of typ. Maak een veld leeg om het niet te delen."
      />

      <SegmentedControl
        options={[
          { value: 'metric', label: "Kilo's, cm" },
          { value: 'imperial', label: 'Ponden, voet' },
        ]}
        value={unitSystem}
        onChange={(units) => {
          // The fields start again in the other unit, with what was usable.
          validOf('height')(true);
          validOf('weight')(true);
          props.onUnitSystemChange(units);
        }}
      />

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Lengte</Text>
        {metric ? (
          <TypedNumber
            key="height-cm-typed"
            look="hero"
            label="Lengte"
            unit="cm"
            {...HEIGHT_CM}
            value={props.heightCm === null ? null : Math.round(heightCm)}
            onChange={props.onHeightChange}
            onValid={validOf('height')}
          />
        ) : (
          <TypedFeet
            key="height-in-typed"
            look="hero"
            label="Lengte"
            {...HEIGHT_IN}
            value={props.heightCm === null ? null : cmToInches(heightCm)}
            onChange={(inches) => props.onHeightChange(inches === null ? null : inchesToCm(inches))}
            onValid={validOf('height')}
          />
        )}
        {/* The key remounts the ruler when switching units, so it starts at the right spot. */}
        {metric ? (
          <RulerPicker
            key="height-cm"
            {...HEIGHT_CM}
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
            {...HEIGHT_IN}
            step={1}
            majorEvery={12}
            value={cmToInches(heightCm)}
            onChange={(inches) => props.onHeightChange(inchesToCm(inches))}
            formatLabel={(inches) => formatFeetInches(inches)}
            accessibilityLabel="Lengte"
            accessibilityValueText={hasHeight ? formatFeetInches(cmToInches(heightCm)) : EMPTY}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Gewicht</Text>
        <TypedNumber
          key={`weight-${unitSystem}`}
          look="hero"
          label="Gewicht"
          unit={metric ? 'kg' : 'lb'}
          decimal={metric}
          {...(metric ? WEIGHT_KG : WEIGHT_LB)}
          value={props.weightKg === null || metric ? props.weightKg : kgToLb(weightKg)}
          onChange={(weight) => props.onWeightChange(weight === null || metric ? weight : lbToKg(weight))}
          onValid={validOf('weight')}
        />
        {metric ? (
          <RulerPicker
            key="weight-kg"
            {...WEIGHT_KG}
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
            {...WEIGHT_LB}
            step={1}
            majorEvery={10}
            value={kgToLb(weightKg)}
            onChange={(lb) => props.onWeightChange(lbToKg(lb))}
            accessibilityLabel="Gewicht"
            accessibilityValueText={hasWeight ? `${kgToLb(weightKg)} pond` : EMPTY}
          />
        )}
      </View>
    </View>
  );
}

/** Read out while nothing is given. */
const EMPTY = 'Niet ingevuld';

const styles = StyleSheet.create({
  container: { gap: space[6] },
  section: { gap: space[2] },
  sectionLabel: { ...typography.eyebrow, textAlign: 'center', color: colors.textMuted },
});
