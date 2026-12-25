import { StyleSheet, Text, View } from 'react-native';

import SegmentedControl from '../../components/SegmentedControl';
import TypedNumber, { TypedFeet } from '../../components/TypedNumber';
import { colors, space, surfaces, typography } from '../../design-system/theme';
import type { UnitSystem } from '../../profile/types';
import { AGE, HEIGHT_CM, HEIGHT_IN, WEIGHT_KG, WEIGHT_LB } from '../limits';
import StepHeader from '../StepHeader';
import { cmToInches, inchesToCm, kgToLb, lbToKg } from '../units';
import { useValid } from '../useValid';
import type { GenderChoice } from './GenderStep';

/** null = left empty. */
export type AboutYou = {
  gender: GenderChoice;
  age: number | null;
  unitSystem: UnitSystem;
  heightCm: number | null;
  weightKg: number | null;
};

type Props = { value: AboutYou; onChange: (value: AboutYou) => void; onValid: (valid: boolean) => void };

/** The optional questions together, so skipping them is one tap. */
export default function AboutYouStep({ value, onChange, onValid }: Props) {
  const { gender, age, unitSystem, heightCm, weightKg } = value;
  const change = (part: Partial<AboutYou>) => onChange({ ...value, ...part });
  const validOf = useValid(onValid);
  const metric = unitSystem === 'metric';

  return (
    <View style={styles.container}>
      <StepHeader
        title="Nog iets over jezelf"
        subtitle="Optioneel: vul in wat je wil. Alleen jij ziet het, en een Personal Trainer die je zelf koppelt. Aanpassen kan altijd in je profiel."
      />

      <View style={styles.group}>
        <Text style={styles.label}>Geslacht</Text>
        <SegmentedControl
          options={[
            { value: 'female', label: 'Vrouw' },
            { value: 'male', label: 'Man' },
            { value: 'unspecified', label: 'Zeg ik liever niet' },
          ]}
          value={gender}
          onChange={(choice) => change({ gender: choice })}
        />
      </View>

      <View style={styles.card}>
        <TypedNumber
          look="row"
          label="Leeftijd"
          unit="jaar"
          {...AGE}
          value={age}
          onChange={(years) => change({ age: years })}
          onValid={validOf('age')}
        />
        {metric ? (
          <TypedNumber
            key="cm"
            look="row"
            label="Lengte"
            unit="cm"
            {...HEIGHT_CM}
            value={heightCm === null ? null : Math.round(heightCm)}
            onChange={(cm) => change({ heightCm: cm })}
            onValid={validOf('height')}
          />
        ) : (
          <TypedFeet
            key="feet"
            look="row"
            label="Lengte"
            {...HEIGHT_IN}
            value={heightCm === null ? null : cmToInches(heightCm)}
            onChange={(inches) => change({ heightCm: inches === null ? null : inchesToCm(inches) })}
            onValid={validOf('height')}
          />
        )}
        <TypedNumber
          key={unitSystem}
          look="row"
          label="Gewicht"
          unit={metric ? 'kg' : 'lb'}
          decimal={metric}
          {...(metric ? WEIGHT_KG : WEIGHT_LB)}
          value={weightKg === null || metric ? weightKg : kgToLb(weightKg)}
          onChange={(weight) => change({ weightKg: weight === null || metric ? weight : lbToKg(weight) })}
          onValid={validOf('weight')}
        />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Eenheden</Text>
        <SegmentedControl
          options={[
            { value: 'metric', label: 'kg en cm' },
            { value: 'imperial', label: 'lb en ft' },
          ]}
          value={unitSystem}
          onChange={(units) => {
            // The fields start again in the other unit, with what was usable.
            validOf('height')(true);
            validOf('weight')(true);
            change({ unitSystem: units });
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space[6] },
  group: { gap: space[2] },
  label: { ...typography.label, color: colors.textSecondary },
  card: { ...surfaces.card, padding: space[4], gap: space[4] },
});
