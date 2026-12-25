import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PageHero from '../components/PageHero';
import PrimaryButton from '../components/PrimaryButton';
import SectionHeading from '../components/SectionHeading';
import { colors, layout, space, surfaces, typography } from '../design-system/theme';
import type { UnitSystem } from '../profile/types';
import ExerciseComparisons from '../progress/ExerciseComparisons';
import PeriodTable from '../progress/PeriodTable';
import { headline, periodText, subline } from '../progress/text';
import FeelSection from './FeelSection';
import type { Report } from './types';

/** More than this starts folded, so the whole report stays easy to read. */
const FIRST = 3;

type Props = {
  report: Report;
  units: UnitSystem;
  /** "Van Jonas · 25 december" */
  eyebrow: string;
  /** Which workouts the numbers are about. */
  footer: string;
};

/** A sent report, as the client reads it and as the trainer sees it back. */
export default function ReportView({ report: { message, content }, units, eyebrow, footer }: Props) {
  const [all, setAll] = useState(false);
  const { comparison, feel } = content;
  const { exercises, then, now } = comparison;
  const table = <PeriodTable comparison={comparison} units={units} />;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView>
        <PageHero eyebrow={eyebrow} title={headline(comparison)} subtitle={subline(comparison)}>
          {message ? <Text style={styles.message}>{message}</Text> : table}
        </PageHero>
        <View style={styles.content}>
          {message && <View style={styles.card}>{table}</View>}
          {exercises.length > 0 && (
            <View style={styles.section}>
              <View>
                <SectionHeading>Per oefening</SectionHeading>
                <Text style={styles.caption}>
                  Beste set van {periodText(then)} en {periodText(now)}
                </Text>
              </View>
              <ExerciseComparisons exercises={all ? exercises : exercises.slice(0, FIRST)} units={units} />
              {!all && exercises.length > FIRST && (
                <PrimaryButton label={`Toon alle ${exercises.length} oefeningen`} variant="secondary" onPress={() => setAll(true)} />
              )}
            </View>
          )}
          <FeelSection feel={feel} />
          <Text style={styles.note}>{footer}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  message: { ...typography.body, color: colors.textPrimary },
  card: { ...surfaces.card, padding: space[4] },
  section: { gap: space[3] },
  caption: { ...typography.caption, color: colors.textMuted },
  note: { ...typography.caption, color: colors.textMuted, paddingHorizontal: space[4] },
});
