import { Lock, Mars, Venus } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import OptionCard from '../../components/OptionCard';
import type { Gender } from '../../profile/types';
import { space } from '../../design-system/theme';
import StepHeader from '../StepHeader';

/** 'unspecified' = "liever niet zeggen"; undefined = nothing chosen yet. */
export type GenderChoice = Gender | 'unspecified' | undefined;

type Props = { value: GenderChoice; onChange: (value: GenderChoice) => void };

export default function GenderStep({ value, onChange }: Props) {
  return (
    <View style={styles.container}>
      <StepHeader
        title="Welke past bij je?"
        subtitle="We gebruiken dit om je calorieën en trainingsadvies beter af te stemmen. Alleen jij ziet het."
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
