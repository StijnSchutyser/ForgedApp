import { Trophy } from 'lucide-react-native';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PageIntro from '../components/PageIntro';
import { colors, layout } from '../design-system/theme';
import type { UnitSystem } from '../profile/types';
import RecordRows from './RecordRows';
import { newestRecords } from './stats';
import type { Workout } from './types';

type Props = {
  workouts: Workout[];
  units: UnitSystem;
  /** Opens the progress of one exercise. */
  onOpen: (exerciseId: string) => void;
};

/** The record of every exercise, the newest first. For the user, and for the trainer of a client. */
export default function RecordsPage({ workouts, units, onOpen }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <PageIntro
          icon={Trophy}
          title="Records"
          body="De zwaarste set per oefening, of de meeste reps of langste tijd. Het nieuwste record staat bovenaan."
        />
        <RecordRows records={newestRecords(workouts)} units={units} onOpen={onOpen} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
});
