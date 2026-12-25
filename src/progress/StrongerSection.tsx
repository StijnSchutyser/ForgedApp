import { History } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import IconTile from '../components/IconTile';
import { ListRow, ListSection } from '../components/List';
import { space } from '../design-system/theme';
import type { Workout } from '../workouts/types';
import { comparisons, firstChoice } from './compare';
import ComparisonTitle from './ComparisonTitle';

/** Top of a progress screen: how many exercises got stronger, and the way to Toen en nu. Nothing when it is too early to say. */
export default function StrongerSection({ workouts, onOpen }: { workouts: Workout[]; onOpen: () => void }) {
  const comparison = firstChoice(comparisons(workouts));
  if (!comparison) return null;
  return (
    <View style={styles.section}>
      <ComparisonTitle comparison={comparison} />
      <ListSection>
        <ListRow
          label="Toen en nu"
          detail="Per oefening de beste set van twee periodes"
          leading={<IconTile icon={History} tone="ember" />}
          onPress={onOpen}
        />
      </ListSection>
    </View>
  );
}

const styles = StyleSheet.create({ section: { gap: space[4] } });
