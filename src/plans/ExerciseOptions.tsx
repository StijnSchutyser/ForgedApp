import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Chip, { ChipGroup } from '../components/Chip';
import NumberField from '../components/NumberField';
import TextField from '../components/TextField';
import { colors, space, typography } from '../design-system/theme';
import { AMOUNT_LABEL, type AmountUnit } from '../exercises/amount';
import {
  DEFAULT_REST,
  NOTE_MAX,
  REST_MAX,
  REST_MAX_DIGITS,
  repsMode,
  restText,
  withRepsMode,
  withTimeRange,
  withUnit,
  type ExerciseTarget,
  type RepsMode,
  type RestTarget,
} from './targets';
import TimeField from './TimeField';

const REPS_MODES: { mode: RepsMode; label: string }[] = [
  { mode: 'fixed', label: 'Vast aantal' },
  { mode: 'range', label: 'Van tot' },
  { mode: 'pyramid', label: 'Piramide' },
];
const RESTS = [0, 30, 60, 90, 120, 180];
/** A new rest from-to is this much longer at the most: 1 minute becomes 1–3. */
const REST_RANGE = 120;
/** The phases of a tempo, in the order of the 4-2-1-0 notation. */
const PHASES = ['Zakken', 'Onder', 'Heffen', 'Boven'];

/** An exercise this one, or its block, can be done together with. */
export type Partner = { key: string; name: string; onLink: () => void };

type Props = {
  /** Name of the exercise, for screen readers. */
  name: string;
  unit: AmountUnit;
  /** What it can be counted in; see countUnits(). There is only a choice with more than one. */
  units: AmountUnit[];
  target: ExerciseTarget;
  onChange: (target: ExerciseTarget) => void;
  /** The rest belongs to the block then, so it isn't here. */
  inBlock: boolean;
  partners: Partner[];
  /** Fields that go under the choice of reps, where they aren't on screen already. */
  reps?: ReactNode;
};

/** Everything about an exercise besides its sets and reps. Same for a plan and a workout. */
export default function ExerciseOptions({ name, unit, units, target, onChange, inBlock, partners, reps }: Props) {
  const timed = unit !== 'reps';
  return (
    <View style={styles.options}>
      {units.length > 1 && (
        <Option title="Tellen in">
          <ChipGroup label={`${name}, tellen in`}>
            {units.map((choice) => (
              <Chip
                key={choice}
                single
                label={AMOUNT_LABEL[choice]}
                selected={unit === choice}
                onPress={() => {
                  if (unit !== choice) onChange(withUnit(target, choice));
                }}
              />
            ))}
          </ChipGroup>
        </Option>
      )}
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
      {timed && unit !== 'steps' && (
        <Option title="Duur">
          <ChipGroup label={`${name}, duur`}>
            {[false, true].map((range) => (
              <Chip
                key={String(range)}
                single
                label={range ? 'Van tot' : 'Vaste tijd'}
                selected={(target.seconds_max !== null) === range}
                onPress={() => {
                  if ((target.seconds_max !== null) !== range) onChange(withTimeRange(target, range, unit));
                }}
              />
            ))}
          </ChipGroup>
        </Option>
      )}
      {reps}
      {!inBlock && (
        <Option title="Rust na elke set">
          <RestPicker name={name} value={target} onChange={(rest) => onChange({ ...target, ...rest })} />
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

type RestProps = { name: string; value: RestTarget; onChange: (rest: RestTarget) => void };

/** Usual rest times to tap, a field for any other number of seconds, or a rest from-to in minutes. */
export function RestPicker({ name, value, onChange }: RestProps) {
  const { rest_seconds, rest_max_seconds } = value;
  const range = rest_max_seconds !== null;
  const fixed = (seconds: number) => onChange({ rest_seconds: seconds, rest_max_seconds: null });
  const limit = (seconds: number | null) => Math.min(seconds ?? 0, REST_MAX);

  function startRange() {
    const shortest = rest_seconds || DEFAULT_REST;
    onChange({ rest_seconds: shortest, rest_max_seconds: limit(shortest + REST_RANGE) });
  }

  return (
    <View style={styles.option}>
      <ChipGroup label={`${name}, rust`}>
        {RESTS.map((rest) => (
          <Chip
            key={rest}
            single
            label={rest === 0 ? 'Geen' : restText({ rest_seconds: rest, rest_max_seconds: null })}
            selected={!range && rest_seconds === rest}
            onPress={() => fixed(rest)}
          />
        ))}
        <Chip single label="Van tot" selected={range} onPress={() => !range && startRange()} />
        {!range && (
          <View style={styles.other}>
            <NumberField
              style={styles.field}
              label={`${name}, rust in seconden`}
              value={String(rest_seconds || '')}
              placeholder="0"
              maxLength={REST_MAX_DIGITS}
              onChangeText={(text) => fixed(Number(text))}
            />
            <Text style={styles.unit}>s</Text>
          </View>
        )}
      </ChipGroup>
      {range && (
        <View style={styles.other}>
          <TimeField
            name={`${name}, kortste rust`}
            unit="minutes"
            style={styles.field}
            seconds={rest_seconds}
            onChange={(seconds) => onChange({ ...value, rest_seconds: limit(seconds) })}
          />
          <Text style={styles.unit}>–</Text>
          <TimeField
            name={`${name}, langste rust`}
            unit="minutes"
            style={styles.field}
            seconds={rest_max_seconds}
            onChange={(seconds) => onChange({ ...value, rest_max_seconds: limit(seconds) })}
          />
          <Text style={styles.unit}>min</Text>
        </View>
      )}
    </View>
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
