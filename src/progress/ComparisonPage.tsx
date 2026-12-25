import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PageHero from '../components/PageHero';
import SectionHeading from '../components/SectionHeading';
import { colors, layout, space, typography } from '../design-system/theme';
import type { UnitSystem } from '../profile/types';
import type { Workout } from '../workouts/types';
import AgainstPicker from './AgainstPicker';
import { comparisons, firstChoice, type Against } from './compare';
import ExerciseComparisons from './ExerciseComparisons';
import PeriodTable from './PeriodTable';
import { headline, periodText, subline } from './text';
import TooEarly from './TooEarly';

type Props = {
  workouts: Workout[];
  units: UnitSystem;
  onOpen: (exerciseId: string) => void;
  /** What to open with, when that was chosen before. */
  initial?: Against;
  /** Small line at the bottom. */
  footer?: string;
};

/** Toen en nu: the last four weeks next to four earlier ones. For the user, and for the trainer of a client. */
export default function ComparisonPage({ workouts, units, onOpen, initial, footer }: Props) {
  const [chosen, setChosen] = useState(initial);
  const options = useMemo(() => comparisons(workouts), [workouts]);
  const comparison = options.find((c) => c.against === chosen) ?? firstChoice(options);
  if (!comparison) return <TooEarly workouts={workouts} />;

  const { exercises, added, then, now } = comparison;
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView>
        <PageHero title={headline(comparison)} subtitle={subline(comparison)}>
          <PeriodTable comparison={comparison} units={units} />
        </PageHero>
        <View style={styles.content}>
          <AgainstPicker options={options} value={comparison.against} onChange={setChosen} />
          <View style={styles.section}>
            <View>
              <SectionHeading>Per oefening</SectionHeading>
              <Text style={styles.caption}>
                Beste set van {periodText(then)} en {periodText(now)}
              </Text>
            </View>
            {exercises.length > 0 ? (
              <ExerciseComparisons exercises={exercises} units={units} onOpen={onOpen} />
            ) : (
              <Text style={styles.body}>Geen enkele oefening staat in beide periodes.</Text>
            )}
            {added.length > 0 && <Text style={styles.note}>Nieuw sinds toen, dus nog niet vergeleken: {added.join(', ')}.</Text>}
            {footer && <Text style={styles.note}>{footer}</Text>}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  section: { gap: space[3] },
  caption: { ...typography.caption, color: colors.textMuted },
  body: { ...typography.body, color: colors.textSecondary },
  note: { ...typography.caption, color: colors.textMuted, paddingHorizontal: space[4] },
});
