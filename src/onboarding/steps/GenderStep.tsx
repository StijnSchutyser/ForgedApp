import { Lock, Mars, Venus } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import OptionCard from '../../components/OptionCard';
import type { Gender } from '../../profile/types';
import { space } from '../../design-system/theme';
import StepHeader from '../StepHeader';

/** 'unspecified' = "liever niet zeggen"; undefined = nothing chosen yet. */
export type GenderChoice = Gender | 'unspecified' | undefined;

type Props = {
  value: GenderChoice;
  onChange: (value: GenderChoice) => void;
};

export default function GenderStep({ value, onChange }: Props) {
  return (
    <View style={styles.container}>
      <StepHeader
        title="Wat is je geslacht?"
        subtitle="Optioneel. Alleen jij ziet het, en een Personal Trainer die je zelf koppelt. Aanpassen kan altijd in je profiel."
      />
      <View style={styles.options} accessibilityRole="radiogroup">
        <OptionCard
          label="Vrouw"
          icon={Venus}
          selected={value === 'female'}
          onPress={() => onChange('female')}
        />
        <OptionCard
          label="Man"
          icon={Mars}
          selected={value === 'male'}
          onPress={() => onChange('male')}
        />
        <OptionCard
          label="Liever niet zeggen"
          icon={Lock}
          selected={value === 'unspecified'}
          onPress={() => onChange('unspecified')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space[8] },
  options: { gap: space[3] },
});
