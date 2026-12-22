import { router, useLocalSearchParams } from 'expo-router';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Chip, { ChipGroup } from '../components/Chip';
import PrimaryButton from '../components/PrimaryButton';
import { colors, layout, space, typography } from '../design-system/theme';
import { useExerciseFilter } from '../exercises/ExercisePickerProvider';
import { EQUIPMENT, GROUP_SECTIONS } from '../exercises/groups';
import { filterExercises } from '../exercises/search';

/** Bottom sheet of the exercise picker: choose groups (?kind=groups) or equipment (?kind=equipment). */
export default function ExerciseFilterSheet() {
  const { kind } = useLocalSearchParams<{ kind: 'groups' | 'equipment' }>();
  const { filter, changeFilter } = useExerciseFilter();
  const { bottom } = useSafeAreaInsets();

  const count = filterExercises(filter).length;
  const chosen = kind === 'equipment' ? filter.equipment : filter.groups;

  function toggle<Key>(keys: Key[], key: Key) {
    return keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key];
  }

  return (
    <View style={[styles.sheet, { paddingBottom: Platform.OS === 'ios' ? space[4] : bottom + space[4] }]}>
      <Text style={styles.title} accessibilityRole="header">
        {kind === 'equipment' ? 'Materiaal' : 'Groep'}
      </Text>

      {kind === 'equipment' ? (
        <ChipGroup>
          {EQUIPMENT.map(({ key, label }) => (
            <Chip
              key={key}
              label={label}
              selected={filter.equipment.includes(key)}
              onPress={() => changeFilter({ equipment: toggle(filter.equipment, key) })}
            />
          ))}
        </ChipGroup>
      ) : (
        GROUP_SECTIONS.map((section) => (
          <View key={section.label} style={styles.section}>
            <Text style={styles.caption}>{section.label}</Text>
            <ChipGroup>
              {section.groups.map(({ key, label }) => (
                <Chip
                  key={key}
                  label={label}
                  selected={filter.groups.includes(key)}
                  onPress={() => changeFilter({ groups: toggle(filter.groups, key) })}
                />
              ))}
            </ChipGroup>
          </View>
        ))
      )}

      <View style={styles.actions}>
        <View style={styles.action}>
          <PrimaryButton
            label="Wissen"
            variant="secondary"
            disabled={chosen.length === 0}
            onPress={() => changeFilter(kind === 'equipment' ? { equipment: [] } : { groups: [] })}
          />
        </View>
        <View style={styles.action}>
          <PrimaryButton label={count === 1 ? 'Toon 1 oefening' : `Toon ${count} oefeningen`} onPress={() => router.back()} />
        </View>
      </View>
    </View>
  );
}

// No flex: 1 here: the sheet measures its content to know its height.
const styles = StyleSheet.create({
  sheet: { padding: layout.screenMargin, paddingTop: space[6], gap: space[6], backgroundColor: colors.surfaceCard },
  title: { ...typography.headline, color: colors.textPrimary, textAlign: 'center' },
  section: { gap: space[2] },
  caption: { ...typography.label, color: colors.textMuted },
  actions: { flexDirection: 'row', gap: space[3] },
  action: { flex: 1 },
});
