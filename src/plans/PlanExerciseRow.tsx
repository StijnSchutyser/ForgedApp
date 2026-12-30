import { X } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import NumberField from '../components/NumberField';
import TextLink from '../components/TextLink';
import { Icon } from '../design-system/Icon';
import { colors, icon, space, touch, typography } from '../design-system/theme';
import { countUnits } from '../exercises/amount';
import { exerciseName, findExercise } from '../exercises/library';
import ExerciseOptions, { type Partner } from './ExerciseOptions';
import RepsFields from './RepsFields';
import { DragHandle, SORT_ROW, type Sorting } from './SortableList';
import { optionsText, targetUnit, withSets, type ExerciseTarget } from './targets';
import type { PlanExercise } from './types';

type Props = {
  exercise: PlanExercise;
  onChange: (exercise: PlanExercise) => void;
  onRemove: () => void;
  partners: Partner[];
  /** To drag it to another place; left out when there is nowhere to go. */
  sorting?: Sorting;
};

/** An exercise in the plan editor: its sets and reps, and the other options behind a button. */
export default function PlanExerciseRow({ exercise, onChange, onRemove, partners, sorting }: Props) {
  const [open, setOpen] = useState(false);
  const name = exerciseName(exercise.exercise_id);
  const unit = targetUnit(exercise.exercise_id, exercise);
  const compact = sorting?.compact;
  const inBlock = !!exercise.block;
  const summary = optionsText(exercise, inBlock);
  const change = (target: ExerciseTarget) => onChange({ ...exercise, ...target });

  return (
    <View style={[styles.row, compact && styles.compact]}>
      <View style={styles.head}>
        <DragHandle sorting={sorting}>
          <Text style={styles.name} numberOfLines={compact ? 2 : undefined}>
            {name}
          </Text>
        </DragHandle>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${name} verwijderen`}
          onPress={onRemove}
          hitSlop={(touch.android - icon.sizeInline) / 2}
        >
          <Icon icon={X} size={icon.sizeInline} color={colors.textMuted} />
        </Pressable>
      </View>
      <View style={[styles.body, compact && styles.hidden]}>
        <View style={styles.target}>
          {!inBlock && (
            <>
              <SetsField name={name} label="Sets" value={exercise.sets} onChange={(sets) => change(withSets(exercise, sets))} />
              <Text style={styles.sign}>×</Text>
            </>
          )}
          <RepsFields name={name} unit={unit} target={exercise} onChange={change} />
          <View style={styles.link}>
            <TextLink
              label={open ? 'Sluiten' : 'Opties'}
              accessibilityLabel={`Opties voor ${name} ${open ? 'sluiten' : 'openen'}`}
              expanded={open}
              onPress={() => setOpen(!open)}
            />
          </View>
        </View>
        {open ? (
          <ExerciseOptions
            name={name}
            unit={unit}
            units={countUnits(findExercise(exercise.exercise_id))}
            target={exercise}
            onChange={change}
            inBlock={inBlock}
            partners={partners}
          />
        ) : (
          <>
            {!!summary && <Text style={styles.summary}>{summary}</Text>}
            {!!exercise.note && <Text style={styles.note}>{exercise.note}</Text>}
          </>
        )}
      </View>
    </View>
  );
}

type SetsFieldProps = { name: string; label: string; value: number | null; onChange: (sets: number | null) => void };

/** The number of sets, or the rounds of a superset. */
export function SetsField({ name, label, value, onChange }: SetsFieldProps) {
  return (
    <View style={styles.column}>
      <Text style={styles.caption}>{label}</Text>
      <NumberField
        style={styles.field}
        label={`${name}, aantal ${label.toLowerCase()}`}
        value={value === null ? '' : String(value)}
        placeholder="–"
        maxLength={2}
        onChangeText={(text) => onChange(Number(text) || null)}
      />
    </View>
  );
}

/** Height of a NumberField. */
const FIELD = (Platform.OS === 'ios' ? touch.ios : touch.android) - space[1];

const styles = StyleSheet.create({
  row: { gap: space[2], paddingHorizontal: space[4], paddingVertical: space[3] },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  // Only the title while an exercise is being dragged; the fields keep what was typed.
  compact: { height: SORT_ROW, justifyContent: 'center', paddingVertical: 0 },
  body: { gap: space[2] },
  hidden: { display: 'none' },
  name: { ...typography.body, color: colors.textPrimary },
  target: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', gap: space[2] },
  column: { gap: space[1] },
  caption: { ...typography.caption, color: colors.textMuted },
  field: { width: space[12] },
  sign: { ...typography.body, color: colors.textMuted, paddingBottom: space[2] },
  // Centred on the fields.
  link: { marginLeft: 'auto', alignSelf: 'flex-end', height: FIELD, justifyContent: 'center' },
  summary: { ...typography.caption, fontVariant: ['tabular-nums'], color: colors.textMuted },
  note: { ...typography.caption, color: colors.textSecondary },
});
