import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Chip, { ChipGroup } from '../components/Chip';
import NumberField from '../components/NumberField';
import TextField from '../components/TextField';
import { colors, space, typography } from '../design-system/theme';
import { NOTE_MAX, REST_MAX_DIGITS, repsMode, restText, withRepsMode, type ExerciseTarget, type RepsMode } from './targets';

const REPS_MODES: { mode: RepsMode; label: string }[] = [
  { mode: 'fixed', label: 'Vast aantal' },
  { mode: 'range', label: 'Van tot' },
  { mode: 'pyramid', label: 'Piramide' },
];
const RESTS = [0, 30, 60, 90, 120, 180];
/** The phases of a tempo, in the order of the 4-2-1-0 notation. */
const PHASES = ['Zakken', 'Onder', 'Heffen', 'Boven'];

/** An exercise this one, or its block, can be done together with. */
export type Partner = { key: string; name: string; onLink: () => void };

type Props = {
  /** Name of the exercise, for screen readers. */
  name: string;
  timed: boolean;
  target: ExerciseTarget;
  onChange: (target: ExerciseTarget) => void;
  /** The rest belongs to the block then, so it isn't here. */
  inBlock: boolean;
  partners: Partner[];
  /** Fields that go under the choice of reps, where they aren't on screen already. */
  reps?: ReactNode;
};

/** Everything about an exercise besides its sets and reps. Same for a plan and a workout. */
export default function ExerciseOptions({ name, timed, target, onChange, inBlock, partners, reps }: Props) {
  return (
    <View style={styles.options}>
      {!timed && (
        <Option title="Herhalingen">
          <ChipGroup label={`${name}, herhalingen`}>
            {REPS_MODES.map(({ mode, label }) => (
              <Chip
                key={mode}
                single
                label={label}
                selected={repsMode(target) === mode}
                onPress={() => {
                  if (repsMode(target) !== mode) onChange(withRepsMode(target, mode));
                }}
              />
            ))}
          </ChipGroup>
          {repsMode(target) === 'pyramid' && (
            <Text style={styles.hint}>Elke set minder reps, met telkens wat meer gewicht.</Text>
          )}
        </Option>
      )}
      {reps}
      {!inBlock && (
        <Option title="Rust na elke set">
          <RestPicker name={name} value={target.rest_seconds} onChange={(rest_seconds) => onChange({ ...target, rest_seconds })} />
        </Option>
      )}
      {!timed && (
        <Option title="Tempo in seconden">
          <TempoFields name={name} value={target.tempo} onChange={(tempo) => onChange({ ...target, tempo })} />
        </Option>
      )}
      {partners.length > 0 && (
        <Option title={inBlock ? 'Nog een oefening erbij' : 'Superset met'}>
          <ChipGroup>
            {partners.map((partner) => (
              <Chip key={partner.key} label={partner.name} onPress={partner.onLink} />
            ))}
          </ChipGroup>
          <Text style={styles.hint}>Je doet ze na elkaar en rust pas na allebei. Met nog een oefening erbij wordt het een circuit.</Text>
        </Option>
      )}
      <TextField
        label="Notitie"
        placeholder="Bijvoorbeeld: rug recht"
        value={target.note ?? ''}
        onChangeText={(note) => onChange({ ...target, note })}
        maxLength={NOTE_MAX}
        autoCapitalize="sentences"
        multiline
      />
    </View>
  );
}

/** Usual rest times to tap, and a field for any other number of seconds. */
export function RestPicker({ name, value, onChange }: { name: string; value: number; onChange: (value: number) => void }) {
  return (
    <ChipGroup label={`${name}, rust`}>
      {RESTS.map((rest) => (
        <Chip
          key={rest}
          single
          label={rest === 0 ? 'Geen' : restText(rest)}
          selected={value === rest}
          onPress={() => onChange(rest)}
        />
      ))}
      <View style={styles.other}>
        <NumberField
          style={styles.field}
          label={`${name}, rust in seconden`}
          value={String(value || '')}
          placeholder="0"
          maxLength={REST_MAX_DIGITS}
          onChangeText={(text) => onChange(Number(text))}
        />
        <Text style={styles.unit}>s</Text>
      </View>
    </ChipGroup>
  );
}

type TempoProps = { name: string; value: string | null; onChange: (tempo: string | null) => void };

function TempoFields({ name, value, onChange }: TempoProps) {
  const phases = value?.split('-') ?? PHASES.map(() => '');

  function change(index: number, digit: string) {
    const next = phases.map((phase, i) => (i === index ? digit : phase));
    onChange(next.some(Boolean) ? next.join('-') : null);
  }

  return (
    <View style={styles.tempo}>
      {PHASES.map((phase, i) => (
        <View key={phase} style={styles.phase}>
          <NumberField
            style={styles.field}
            label={`${name}, tempo ${phase.toLowerCase()}`}
            value={phases[i]}
            placeholder="–"
            maxLength={1}
            onChangeText={(digit) => change(i, digit)}
          />
          <Text style={styles.caption}>{phase}</Text>
        </View>
      ))}
    </View>
  );
}

function Option({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.option}>
      <Text style={styles.title}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  options: { gap: space[4], paddingTop: space[2] },
  option: { gap: space[2] },
  title: { ...typography.label, color: colors.textSecondary },
  hint: { ...typography.caption, color: colors.textMuted },
  other: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  unit: { ...typography.body, color: colors.textMuted },
  field: { width: space[12] },
  tempo: { flexDirection: 'row', gap: space[3] },
  phase: { alignItems: 'center', gap: space[1] },
  caption: { ...typography.caption, color: colors.textMuted },
});
