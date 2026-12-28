import { FileSpreadsheet } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import EmptyState from '../../components/EmptyState';
import OptionCard from '../../components/OptionCard';
import PageIntro from '../../components/PageIntro';
import PrimaryButton from '../../components/PrimaryButton';
import { FieldMessage } from '../../components/TextField';
import { colors, layout, space, typography } from '../../design-system/theme';
import { workoutsCsv } from '../../export/csv';
import DateRangePicker from '../../export/DateRangePicker';
import { dayText, monthsBefore, rangeOf, startDay, type Choice, type DayRange } from '../../export/period';
import { shareCsv } from '../../export/shareFile';
import { useAllWorkouts } from '../../export/useAllWorkouts';
import { dayNumber, isoDay } from '../../lib/weeks';
import { useProfile } from '../../profile/ProfileProvider';

/** The user's logged workouts as a file for a spreadsheet, opened from Instellingen. */
export default function ExportScreen() {
  const { profile } = useProfile();
  const { workouts, failed, retry } = useAllWorkouts();
  const [choice, setChoice] = useState<Choice>('months3');
  const [custom, setCustom] = useState<DayRange | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);

  if (!profile) return null;
  if (failed) {
    return (
      <EmptyState
        icon={FileSpreadsheet}
        title="Je workouts konden niet geladen worden"
        body="Controleer je internet en probeer het opnieuw."
        action={{ label: 'Opnieuw proberen', onPress: retry }}
      />
    );
  }
  if (!workouts) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.textPrimary} />
      </View>
    );
  }
  if (!workouts.length) {
    return (
      <EmptyState
        icon={FileSpreadsheet}
        title="Nog niets om te exporteren"
        body="Zodra je een workout gelogd hebt, kan je je gegevens hier exporteren."
      />
    );
  }

  const { unit_system } = profile;
  const today = dayNumber(new Date());
  const first = workouts.reduce((day, workout) => Math.min(day, startDay(workout)), today);
  const range = rangeOf(choice, custom, first, today);
  const chosen = range ? workouts.filter((w) => startDay(w) >= range.from && startDay(w) <= range.to) : [];

  const options: { key: Choice; label: string; detail: string }[] = [
    { key: 'months3', label: 'Afgelopen 3 maanden', detail: `Sinds ${dayText(monthsBefore(today, 3))}` },
    { key: 'months12', label: 'Afgelopen 12 maanden', detail: `Sinds ${dayText(monthsBefore(today, 12))}` },
    { key: 'all', label: 'Sinds het begin', detail: `Je eerste workout was op ${dayText(first)}` },
    { key: 'custom', label: 'Van–tot', detail: 'Kies zelf een begin- en einddatum' },
  ];

  // Nothing may be awaited before shareCsv: a browser only opens its share sheet right after a tap.
  async function exportFile() {
    if (!range) return;
    setBusy(true);
    setError(null);
    try {
      const name = `forged-workouts-${isoDay(range.from)}-tot-${isoDay(range.to)}.csv`;
      await shareCsv(name, workoutsCsv(chosen, unit_system));
    } catch {
      setError('Exporteren is niet gelukt. Probeer het opnieuw.');
    }
    setBusy(false);
  }

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <ScrollView ref={scroll} contentContainerStyle={styles.content}>
        <PageIntro
          icon={FileSpreadsheet}
          title="Gegevens exporteren"
          body="Je krijgt een csv-bestand met elke set die je gelogd hebt. Dat open je in Excel, Numbers of Google Sheets."
        />
        <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel="Periode">
          {options.map(({ key, label, detail }) => (
            <OptionCard key={key} label={label} description={detail} selected={choice === key} onPress={() => setChoice(key)} />
          ))}
        </View>
        {choice === 'custom' && (
          // It opens below the options, partly off the screen.
          <View onLayout={() => scroll.current?.scrollToEnd()}>
            <DateRangePicker range={custom} onChange={setCustom} min={first} max={today} />
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {error && <FieldMessage text={error} />}
        <Text style={styles.count} accessibilityLiveRegion="polite">
          {!range ? 'Kies een begin- en einddatum' : countText(chosen.length)}
        </Text>
        <PrimaryButton label="Exporteren" onPress={exportFile} disabled={!chosen.length} loading={busy} />
      </View>
    </SafeAreaView>
  );
}

function countText(count: number) {
  if (!count) return 'Geen workouts in deze periode';
  return count === 1 ? '1 workout in deze periode' : `${count} workouts in deze periode`;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceCanvas },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  options: { gap: space[3] },
  footer: { padding: layout.screenMargin, gap: space[3] },
  count: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
});
