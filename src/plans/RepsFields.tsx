import { StyleSheet, Text, View } from 'react-native';

import NumberField from '../components/NumberField';
import { colors, space, typography } from '../design-system/theme';
import { repsMode, type ExerciseTarget } from './targets';

type Props = {
  /** Name of the exercise, for screen readers. */
  name: string;
  timed: boolean;
  target: ExerciseTarget;
  onChange: (target: ExerciseTarget) => void;
};

const MODE_LABEL = { fixed: 'Reps', range: 'Reps van – tot', pyramid: 'Reps per set' };
const text = (value: number | null) => (value ? String(value) : '');

/** The reps of an exercise: one number, a range, or a number for every set. Or its seconds. */
export default function RepsFields({ name, timed, target, onChange }: Props) {
  const mode = repsMode(target);
  const steps = target.reps_per_set ?? [];

  return (
    <View style={styles.column}>
      <Text style={styles.caption}>{timed ? 'Seconden' : MODE_LABEL[mode]}</Text>
      <View style={styles.fields}>
        {timed ? (
          <NumberField
            style={styles.wide}
            label={`${name}, seconden`}
            value={text(target.seconds)}
            placeholder="–"
            onChangeText={(value) => onChange({ ...target, seconds: Number(value) || null })}
          />
        ) : mode === 'pyramid' ? (
          steps.map((step, i) => (
            <NumberField
              key={i}
              style={styles.field}
              label={`${name}, reps in set ${i + 1}`}
              value={text(step)}
              placeholder="–"
              maxLength={3}
              onChangeText={(value) =>
                onChange({ ...target, reps_per_set: steps.map((s, j) => (j === i ? Number(value) : s)) })
              }
            />
          ))
        ) : (
          <>
            <NumberField
              style={styles.field}
              label={`${name}, ${mode === 'range' ? 'laagste aantal reps' : 'aantal reps'}`}
              value={text(target.reps_min)}
              placeholder="–"
              maxLength={3}
              onChangeText={(value) => onChange({ ...target, reps_min: Number(value) || null })}
            />
            {mode === 'range' && (
              <>
                <Text style={styles.dash}>–</Text>
                <NumberField
                  style={styles.field}
                  label={`${name}, hoogste aantal reps`}
                  value={text(target.reps_max)}
                  placeholder="–"
                  maxLength={3}
                  onChangeText={(value) => onChange({ ...target, reps_max: Number(value) })}
                />
              </>
            )}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  column: { flexShrink: 1, gap: space[1] },
  caption: { ...typography.caption, color: colors.textMuted },
  fields: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[1] },
  field: { width: space[12] },
  wide: { width: space[12] + space[6] },
  dash: { ...typography.body, color: colors.textMuted },
});
