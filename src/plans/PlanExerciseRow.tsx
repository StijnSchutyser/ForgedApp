import { X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import Chip from '../components/Chip';
import NumberField from '../components/NumberField';
import { Icon } from '../design-system/Icon';
import { colors, icon, space, touch, typography } from '../design-system/theme';
import { exerciseName, findExercise } from '../exercises/library';
import { withRange, type ExerciseTarget } from './targets';
import type { PlanExercise } from './types';

type Props = {
  exercise: PlanExercise;
  onChange: (exercise: PlanExercise) => void;
  onRemove: () => void;
};

/** An exercise in the plan editor: sets × reps, sets × a rep range, or sets × seconds. */
export default function PlanExerciseRow({ exercise, onChange, onRemove }: Props) {
  const name = exerciseName(exercise.exercise_id);
  const timed = findExercise(exercise.exercise_id)?.logType === 'time';
  // Kept apart from reps_max, so the second field doesn't go away while it is empty.
  const [range, setRange] = useState(exercise.reps_max !== null);

  function toggleRange() {
    setRange(!range);
    onChange({ ...exercise, ...withRange(exercise, !range) });
  }

  const field = (key: keyof ExerciseTarget, label: string, maxLength: number) => (
    <NumberField
      style={maxLength > 3 ? styles.wide : styles.field}
      label={`${name}, ${label}`}
      value={exercise[key] === null ? '' : String(exercise[key])}
      placeholder="–"
      maxLength={maxLength}
      onChangeText={(text) => onChange({ ...exercise, [key]: Number(text) || null })}
    />
  );

  return (
    <View style={styles.row}>
      <View style={styles.head}>
        <Text style={styles.name}>{name}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${name} verwijderen`}
          onPress={onRemove}
          hitSlop={(touch.android - icon.sizeInline) / 2}
        >
          <Icon icon={X} size={icon.sizeInline} color={colors.textMuted} />
        </Pressable>
      </View>
      <View style={styles.target}>
        <View style={styles.column}>
          <Text style={styles.caption}>Sets</Text>
          {field('sets', 'aantal sets', 2)}
        </View>
        <Text style={styles.sign}>×</Text>
        <View style={styles.column}>
          <Text style={styles.caption}>{timed ? 'Seconden' : range ? 'Reps van – tot' : 'Reps'}</Text>
          <View style={styles.pair}>
            {timed ? field('seconds', 'seconden', 4) : field('reps_min', range ? 'laagste aantal reps' : 'aantal reps', 3)}
            {!timed && range && (
              <>
                <Text style={styles.dash}>–</Text>
                {field('reps_max', 'hoogste aantal reps', 3)}
              </>
            )}
          </View>
        </View>
        {!timed && (
          <View style={styles.chip}>
            <Chip label="Rep range" selected={range} onPress={toggleRange} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: space[2], paddingHorizontal: space[4], paddingVertical: space[3] },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  name: { ...typography.body, flex: 1, color: colors.textPrimary },
  target: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', gap: space[2] },
  column: { gap: space[1] },
  caption: { ...typography.caption, color: colors.textMuted },
  pair: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  field: { width: space[12] },
  wide: { width: space[12] + space[6] },
  sign: { ...typography.body, color: colors.textMuted, paddingBottom: space[2] },
  dash: { ...typography.body, color: colors.textMuted },
  // Centred on the fields, which are a little higher than a chip.
  chip: { marginLeft: 'auto', paddingBottom: space[1] / 2 },
});
