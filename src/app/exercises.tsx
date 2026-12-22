import { router, Stack } from 'expo-router';
import { Circle, CircleCheck, Square, SquareCheck, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HeaderIconButton from '../components/HeaderIconButton';
import { ListRow, ListSection } from '../components/List';
import PrimaryButton from '../components/PrimaryButton';
import { Icon } from '../design-system/Icon';
import { colors, layout, space, typography } from '../design-system/theme';
import { useExerciseFilter, usePickerRequest } from '../exercises/ExercisePickerProvider';
import FilterButton from '../exercises/FilterButton';
import { equipmentLabel, groupLabel } from '../exercises/groups';
import { filterExercises, groupExercises, type ExerciseSection } from '../exercises/search';
import { PLAN_PARTS } from '../plans/types';

// iOS ticks a circle, Android a checkbox (DESIGN.md).
const [Unchecked, Checked] = Platform.OS === 'ios' ? [Circle, CircleCheck] : [Square, SquareCheck];

/** A block of the list: a heading between the two halves, or one group with its exercises. */
type Block = { key: string; heading: string } | ExerciseSection;

/** Pick exercises from the library. Opened with useExercisePicker(), never directly. */
export default function ExercisesScreen() {
  const request = usePickerRequest();
  const { filter, changeFilter } = useExerciseFilter();
  const [selected, setSelected] = useState<string[]>(request?.selected ?? []);

  const part = PLAN_PARTS.find((p) => p.key === request?.part);
  const blocks = useMemo<Block[]>(() => {
    const { fitting, others } = groupExercises(filterExercises(filter), part?.key);
    if (!part) return fitting;
    return [
      ...(fitting.length > 0 ? [{ key: 'fitting', heading: `Past bij ${part.label}` }, ...fitting] : []),
      ...(others.length > 0 ? [{ key: 'others', heading: 'Andere oefeningen' }, ...others] : []),
    ];
  }, [filter, part]);

  function toggle(id: string) {
    setSelected((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
  }

  function done() {
    request?.onDone(selected);
    router.back();
  }

  const renderBlock = ({ item }: { item: Block }) =>
    'heading' in item ? (
      <Text style={styles.heading} accessibilityRole="header">
        {item.heading}
      </Text>
    ) : (
      <ListSection title={item.title}>
        {item.exercises.map((exercise) => {
          const checked = selected.includes(exercise.id);
          return (
            <ListRow
              key={exercise.id}
              label={exercise.name}
              detail={equipmentLabel(exercise.equipment)}
              checked={checked}
              trailing={
                <Icon icon={checked ? Checked : Unchecked} color={checked ? colors.brandPrimary : colors.borderControl} />
              }
              onPress={() => toggle(exercise.id)}
            />
          );
        })}
      </ListSection>
    );

  const { groups, equipment } = filter;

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
            // Keeps the title and close button while searching.
            hideNavigationBar: false,
            // Under the title, so it doesn't cover the button at the bottom on iOS 26.
            placement: 'stacked',
            tintColor: colors.brandPrimary,
            textColor: colors.textPrimary,
            hintTextColor: colors.textMuted,
            headerIconColor: colors.textPrimary,
            onChangeText: (event) => changeFilter({ query: event.nativeEvent.text }),
            // Android closes the search field without a last onChangeText.
            onClose: () => changeFilter({ query: '' }),
            onCancelButtonPress: () => changeFilter({ query: '' }),
          },
        }}
      />
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        data={blocks}
        keyExtractor={(block) => block.key}
        renderItem={renderBlock}
        extraData={selected}
        initialNumToRender={3}
        // The filters stay in view while scrolling.
        stickyHeaderIndices={[0]}
        ListHeaderComponent={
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
        }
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
  content: { paddingHorizontal: layout.screenMargin, paddingBottom: layout.screenMargin, gap: layout.cardGap },
  filters: { flexDirection: 'row', gap: space[3], paddingVertical: space[2], backgroundColor: colors.surfaceCanvas },
  heading: { ...typography.headline, color: colors.textPrimary },
  empty: { gap: space[4], paddingVertical: space[8] },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2] },
});
