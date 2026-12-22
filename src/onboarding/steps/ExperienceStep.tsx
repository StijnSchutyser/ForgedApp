import { StyleSheet, View } from 'react-native';

import OptionCard from '../../components/OptionCard';
import { EXPERIENCE_LEVELS, type ExperienceLevel } from '../../profile/types';
import { space } from '../../design-system/theme';
import StepHeader from '../StepHeader';

type Props = { value: ExperienceLevel | null; onChange: (value: ExperienceLevel) => void };

export default function ExperienceStep({ value, onChange }: Props) {
  return (
    <View style={styles.container}>
      <StepHeader
        title="Hoeveel ervaring heb je met krachttraining?"
        subtitle="Twijfel je? Kies wat het best past bij hoe vaak je nu traint."
      />
      <View style={styles.options} accessibilityRole="radiogroup">
        {EXPERIENCE_LEVELS.map((level) => (
          <OptionCard
            key={level.key}
            label={level.label}
            detail={level.years}
            description={level.description}
            icon={level.icon}
            selected={value === level.key}
            onPress={() => onChange(level.key)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space[8] },
  options: { gap: space[3] },
});
