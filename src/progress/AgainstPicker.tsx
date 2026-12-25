import { StyleSheet, Text, View } from 'react-native';

import SegmentedControl from '../components/SegmentedControl';
import { colors, space, typography } from '../design-system/theme';
import type { Against, Comparison } from './compare';
import { AGAINST_LABEL } from './text';

type Props = { options: Comparison[]; value: Against; onChange: (against: Against) => void };

/** Chooses what the last four weeks are compared with. Nothing to choose when there is only one. */
export default function AgainstPicker({ options, value, onChange }: Props) {
  if (options.length < 2) return null;
  return (
    <View style={styles.picker}>
      <Text style={styles.label}>Vergelijk met</Text>
      <SegmentedControl
        options={options.map(({ against }) => ({ value: against, label: AGAINST_LABEL[against] }))}
        value={value}
        onChange={onChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  picker: { gap: space[2] },
  label: { ...typography.label, color: colors.textSecondary },
});
