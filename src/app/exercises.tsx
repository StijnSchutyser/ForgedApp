import { router, Stack } from 'expo-router';
import { Circle, CircleCheck, Square, SquareCheck } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ListRow } from '../components/List';
import PrimaryButton from '../components/PrimaryButton';
import SearchField from '../components/SearchField';
import SectionHeading from '../components/SectionHeading';
import { Icon } from '../design-system/Icon';
import { colors, layout, space, surfaces, typography } from '../design-system/theme';
import { useExerciseFilter, usePickerRequest } from '../exercises/ExercisePickerProvider';
import FilterButton from '../exercises/FilterButton';
import { equipmentLabel, groupLabel } from '../exercises/groups';
import { filterExercises, groupExercises, type ExerciseSection } from '../exercises/search';
import type { Exercise } from '../exercises/types';
import { PLAN_PARTS } from '../plans/types';

// iOS ticks a circle, Android a checkbox (DESIGN.md).
const [Unchecked, Checked] = Platform.OS === 'ios' ? [Circle, CircleCheck] : [Square, SquareCheck];

/**
 * One line of the list: a heading between the two halves, the title of a group, or an exercise.
 * Every exercise is its own line, so the list only draws what is on screen: a group can hold hundreds.
 */
type Line =
  | { key: string; heading: string }
  | { key: string; title: string }
  | { key: string; exercise: Exercise; first: boolean; last: boolean };

const toLines = (sections: ExerciseSection[]): Line[] =>
  sections.flatMap(({ key, title, exercises }) => [
    { key, title },
    ...exercises.map((exercise, i) => ({
      key: `${key}/${exercise.id}`,
      exercise,
      first: i === 0,
      last: i === exercises.length - 1,
    })),
  ]);

/** Pick exercises from the library. Opened with useExercisePicker(), never directly. */
export default function ExercisesScreen() {
  const request = usePickerRequest();
  const { filter, changeFilter } = useExerciseFilter();
  const [selected, setSelected] = useState<string[]>(request?.selected ?? []);

  const part = PLAN_PARTS.find((p) => p.key === request?.part);
  const lines = useMemo<Line[]>(() => {
    const { fitting, others } = groupExercises(filterExercises(filter), part?.key);
    if (!part) return toLines(fitting);
    return [
      ...(fitting.length > 0 ? [{ key: 'fitting', heading: `Past bij ${part.label}` }, ...toLines(fitting)] : []),
      ...(others.length > 0 ? [{ key: 'others', heading: 'Andere oefeningen' }, ...toLines(others)] : []),
    ];
  }, [filter, part]);

  function toggle(id: string) {
    setSelected((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
  }

  function done() {
    request?.onDone(selected);
    router.back();
  }

  function renderLine({ item, index }: { item: Line; index: number }) {
    if ('heading' in item) {
      return (
        <View style={index > 0 && styles.spaced}>
          <SectionHeading>{item.heading}</SectionHeading>
        </View>
      );
    }
    if ('title' in item) {
      return (
        <Text style={[styles.groupTitle, index > 0 && styles.spaced]} accessibilityRole="header">
          {item.title}
        </Text>
      );
    }
    const { exercise, first, last } = item;
    const checked = selected.includes(exercise.id);
    return (
      <View style={[styles.card, first && styles.cardTop, last && styles.cardBottom]}>
        {!first && <View style={styles.divider} />}
        <ListRow
          label={exercise.name}
          detail={equipmentLabel(exercise.equipment)}
          checked={checked}
          trailing={
            <Icon icon={checked ? Checked : Unchecked} color={checked ? colors.brandPrimary : colors.borderControl} />
          }
          onPress={() => toggle(exercise.id)}
        />
      </View>
    );
  }

  const { groups, equipment } = filter;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Oefeningen kiezen' }} />
      <View style={styles.top}>
        <SearchField
          value={filter.query}
          onChangeText={(query) => changeFilter({ query })}
          placeholder="Zoek een oefening"
        />
        <View style={styles.filters}>
          <FilterButton
            label={
              groups.length === 0 ? 'Alle groepen' : groups.length === 1 ? groupLabel(groups[0]) : `${groups.length} groepen`
            }
            active={groups.length > 0}
            onPress={() => router.push({ pathname: '/exercise-filter', params: { kind: 'groups' } })}
          />
          <FilterButton
            label={
              equipment.length === 0
                ? 'Alle materialen'
                : equipment.length === 1
                  ? equipmentLabel(equipment[0])
                  : `${equipment.length} materialen`
            }
            active={equipment.length > 0}
            onPress={() => router.push({ pathname: '/exercise-filter', params: { kind: 'equipment' } })}
          />
        </View>
      </View>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        data={lines}
        keyExtractor={(line) => line.key}
        renderItem={renderLine}
        extraData={selected}
        initialNumToRender={15}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Geen oefening gevonden. Probeer een ander woord of wis de filters.</Text>
            {(groups.length > 0 || equipment.length > 0) && (
              <PrimaryButton
                label="Filters wissen"
                variant="secondary"
                onPress={() => changeFilter({ groups: [], equipment: [] })}
              />
            )}
          </View>
        }
      />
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
  content: { paddingHorizontal: layout.screenMargin, paddingVertical: space[2] },
  spaced: { marginTop: layout.cardGap },
  // Together these look like a ListSection, one line at a time.
  groupTitle: { ...typography.eyebrow, color: colors.textMuted, paddingHorizontal: space[4], marginBottom: space[2] },
  card: { ...surfaces.card, borderRadius: 0, borderTopWidth: 0, borderBottomWidth: 0, overflow: 'hidden' },
  cardTop: {
    borderTopWidth: surfaces.card.borderWidth,
    borderTopLeftRadius: surfaces.card.borderRadius,
    borderTopRightRadius: surfaces.card.borderRadius,
  },
  cardBottom: {
    borderBottomWidth: surfaces.card.borderWidth,
    borderBottomLeftRadius: surfaces.card.borderRadius,
    borderBottomRightRadius: surfaces.card.borderRadius,
  },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: space[4], backgroundColor: colors.borderDivider },
  top: { gap: space[3], paddingHorizontal: layout.screenMargin, paddingVertical: space[2] },
  filters: { flexDirection: 'row', gap: space[3] },
  empty: { gap: space[4], paddingVertical: space[8] },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2] },
});
