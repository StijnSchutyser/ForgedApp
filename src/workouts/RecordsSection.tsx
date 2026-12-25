import { StyleSheet, View } from 'react-native';

import { ListRow, ListSection } from '../components/List';
import SectionHeading from '../components/SectionHeading';
import { space } from '../design-system/theme';
import { amountUnit } from '../exercises/amount';
import type { UnitSystem } from '../profile/types';
import { setText, shortDate } from './format';
import { personalRecords } from './stats';
import type { Workout } from './types';

type Props = {
  workouts: Workout[];
  units: UnitSystem;
  /** Opens the progress of one exercise. */
  onOpen: (exerciseId: string) => void;
};

/** The best set of every exercise. */
export default function RecordsSection({ workouts, units, onOpen }: Props) {
  return (
    <View style={styles.section}>
      <SectionHeading>Records</SectionHeading>
      <ListSection footer="De zwaarste set per oefening, of de meeste reps of langste tijd.">
        {personalRecords(workouts).map((r) => (
          <ListRow
            key={r.exerciseId}
            label={r.name}
            detail={shortDate(new Date(r.date))}
            value={setText(r.best, units, amountUnit(r.exerciseId))}
            accessibilityHint="Toont je voortgang met deze oefening"
            onPress={() => onOpen(r.exerciseId)}
          />
        ))}
      </ListSection>
    </View>
  );
}

const styles = StyleSheet.create({ section: { gap: space[3] } });
