import { StyleSheet, View } from 'react-native';

import OptionCard from '../../components/OptionCard';
import { GOALS, type GoalKey } from '../../profile/types';
import { space } from '../../design-system/theme';
import StepHeader from '../StepHeader';

type Props = { value: GoalKey[]; onChange: (value: GoalKey[]) => void };

export default function GoalsStep({ value, onChange }: Props) {
  function toggle(key: GoalKey) {
    onChange(value.includes(key) ? value.filter((k) => k !== key) : [...value, key]);
  }

  return (
    <View style={styles.container}>
      <StepHeader
        title="Wat wil je bereiken?"
        subtitle="Kies alles wat bij je past. Je kan dit later altijd aanpassen in je profiel."
      />
      <View style={styles.options}>
        {GOALS.map((goal) => (
          <OptionCard
            key={goal.key}
            kind="checkbox"
            label={goal.label}
            icon={goal.icon}
            selected={value.includes(goal.key)}
            onPress={() => toggle(goal.key)}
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
