import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Answers from '../checkIns/Answers';
import SectionHeading from '../components/SectionHeading';
import { colors, space, surfaces, typography } from '../design-system/theme';
import { amountUnit } from '../exercises/amount';
import { blockName } from '../plans/blocks';
import { targetText, targetUnit } from '../plans/targets';
import type { UnitSystem } from '../profile/types';
import { fullTarget } from './draft';
import { dateText, setText, timeText } from './format';
import type { LoggedExercise, Workout } from './types';
import WorkoutStats from './WorkoutStats';

type Props = {
  workout: Workout;
  units: UnitSystem;
  /** What a trainer wrote back; it goes with the answers it is about. */
  reply?: ReactNode;
};

/** A saved workout, to read: when it was, how much, and every set next to what was asked. */
export default function WorkoutDetails({ workout, units, reply }: Props) {
  const sizeOf = (block: LoggedExercise['block']) => workout.exercises.filter((e) => e.block === block).length;
  return (
    <>
      <View style={styles.summary}>
        <Text style={styles.when}>
          {dateText(new Date(workout.started_at))}, {timeText(new Date(workout.started_at))}
        </Text>
        <WorkoutStats workout={workout} units={units} />
      </View>

      {/* Only the user sees this: a trainer doesn't get the workout at all. */}
      {workout.shared_with_trainer === false && <Text style={styles.private}>Niet gedeeld met je Personal Trainer</Text>}
      {reply}
      <Answers checkIn={workout.check_in} review={workout.review} />

      <View style={styles.exercises}>
        <SectionHeading>Oefeningen</SectionHeading>
        {workout.exercises.map((exercise, i) => (
          <Exercise key={i} exercise={exercise} blockSize={exercise.block ? sizeOf(exercise.block) : 0} units={units} />
        ))}
      </View>
    </>
  );
}

/** One exercise on one card: what was asked on top, what was done below it. */
function Exercise({ exercise, blockSize, units }: { exercise: LoggedExercise; blockSize: number; units: UnitSystem }) {
  const { name, tempo, note, sets, exercise_id, log_type } = exercise;
  const unit = amountUnit(exercise_id, log_type);
  const target = exercise.target && fullTarget(exercise.target);
  const asked = target ? targetText(target, targetUnit(exercise_id, target, unit)) : '';
  const details = [asked && `Doel ${asked}`, blockSize > 0 && blockName(blockSize), tempo && `Tempo ${tempo}`];
  return (
    <View style={styles.card}>
      <View>
        <Text style={styles.name} accessibilityRole="header">
          {name}
        </Text>
        {details.some(Boolean) && <Text style={styles.detail}>{details.filter(Boolean).join(' · ')}</Text>}
      </View>
      <View style={styles.sets}>
        {sets.map((set, i) => {
          const done = setText(set, units, unit);
          return (
            <View key={i} style={styles.set} accessible accessibilityLabel={`Set ${i + 1}: ${done}`}>
              <Text style={styles.number}>{i + 1}</Text>
              <Text style={styles.done}>{done}</Text>
            </View>
          );
        })}
      </View>
      {!!note && <Text style={styles.note}>{note}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  summary: { ...surfaces.card, padding: space[4], gap: space[4] },
  when: { ...typography.headline, color: colors.textPrimary },
  private: { ...typography.label, color: colors.textMuted, textAlign: 'center' },
  exercises: { gap: space[3] },
  card: { ...surfaces.card, padding: space[4], gap: space[2] },
  name: { ...typography.headline, color: colors.textPrimary },
  detail: { ...typography.label, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  // Two next to each other: four sets take two lines, also on a narrow phone.
  sets: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[1] },
  set: { flexDirection: 'row', alignItems: 'baseline', gap: space[2], width: '50%', paddingRight: space[2] },
  number: { ...typography.caption, width: space[4], fontVariant: ['tabular-nums'], color: colors.textMuted },
  done: { ...typography.body, flex: 1, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  note: { ...typography.caption, color: colors.textMuted },
});
