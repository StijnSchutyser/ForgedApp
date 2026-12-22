import { router, Stack } from 'expo-router';
import { Circle, CircleCheck, Square, SquareCheck, X } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HeaderIconButton from '../components/HeaderIconButton';
import { ListRow, ListSection } from '../components/List';
import PrimaryButton from '../components/PrimaryButton';
import { Icon } from '../design-system/Icon';
import { colors, layout, space, typography } from '../design-system/theme';
import { usePickerRequest } from '../exercises/ExercisePickerProvider';
import { searchExercises, splitByPart } from '../exercises/library';
import type { Exercise } from '../exercises/types';
import { PLAN_PARTS } from '../plans/types';

// iOS ticks a circle, Android a checkbox (DESIGN.md).
const [Unchecked, Checked] = Platform.OS === 'ios' ? [Circle, CircleCheck] : [Square, SquareCheck];

/** Pick exercises from the library. Opened with useExercisePicker(), never directly. */
export default function ExercisesScreen() {
  const request = usePickerRequest();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>(request?.selected ?? []);

  const part = PLAN_PARTS.find((p) => p.key === request?.part);
  const found = searchExercises(query);
  const { fitting, others } = part ? splitByPart(found, part.key) : { fitting: found, others: [] };

  function toggle(id: string) {
    setSelected((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
  }

  function done() {
    request?.onDone(selected);
    router.back();
  }

  const row = (exercise: Exercise) => {
    const checked = selected.includes(exercise.id);
    return (
      <ListRow
        key={exercise.id}
        label={exercise.name}
        checked={checked}
        trailing={
          <Icon icon={checked ? Checked : Unchecked} color={checked ? colors.brandPrimary : colors.borderControl} />
        }
        onPress={() => toggle(exercise.id)}
      />
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: 'Oefeningen kiezen',
          headerLeft: () => <HeaderIconButton icon={X} accessibilityLabel="Sluiten" onPress={() => router.back()} />,
          headerSearchBarOptions: {
            placeholder: 'Zoek een oefening',
            autoCapitalize: 'none',
            hideWhenScrolling: false,
            obscureBackground: false,
            // Under the title, so it doesn't cover the button at the bottom on iOS 26.
            placement: 'stacked',
            tintColor: colors.brandPrimary,
            textColor: colors.textPrimary,
            hintTextColor: colors.textMuted,
            headerIconColor: colors.textPrimary,
            onChangeText: (event) => setQuery(event.nativeEvent.text),
            // Android closes the search field without a last onChangeText.
            onClose: () => setQuery(''),
            onCancelButtonPress: () => setQuery(''),
          },
        }}
      />
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {fitting.length > 0 && <ListSection title={part?.label}>{fitting.map(row)}</ListSection>}
        {others.length > 0 && <ListSection title="Andere oefeningen">{others.map(row)}</ListSection>}
        {found.length === 0 && (
          <Text style={styles.empty}>Geen oefening gevonden. Probeer een ander woord.</Text>
        )}
      </ScrollView>
      <View style={styles.footer}>
        <PrimaryButton
          label={selected.length > 0 ? `Klaar (${selected.length} gekozen)` : 'Klaar'}
          onPress={done}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  list: { flex: 1 },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  empty: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2] },
});
