import { StyleSheet, Text, View } from 'react-native';

import Answers from '../checkIns/Answers';
import FloatingPanel from '../components/FloatingPanel';
import { ListRow, ListSection } from '../components/List';
import Scene from '../components/Scene';
import SectionHeading from '../components/SectionHeading';
import { colors, space, typography } from '../design-system/theme';
import { amountUnit } from '../exercises/amount';
import { blockName } from '../plans/blocks';
import type { UnitSystem } from '../profile/types';
import { dateText, setText, timeText } from './format';
import type { Workout } from './types';
import WorkoutStats from './WorkoutStats';

/** A saved workout, to read: when it was, how much, and every set. */
export default function WorkoutDetails({ workout, units }: { workout: Workout; units: UnitSystem }) {
  return (
    <>
      <Scene>
        <View style={styles.summary}>
          <Text style={styles.when}>
            {dateText(new Date(workout.started_at))}, {timeText(new Date(workout.started_at))}
          </Text>
          <FloatingPanel>
            <WorkoutStats workout={workout} units={units} />
          </FloatingPanel>
        </View>
      </Scene>

      {/* Only the user sees this: a trainer doesn't get the workout at all. */}
      {workout.shared_with_trainer === false && <Text style={styles.private}>Niet gedeeld met je Personal Trainer</Text>}
      <Answers checkIn={workout.check_in} review={workout.review} />

      {workout.exercises.map((exercise, i) => (
        <View key={i} style={styles.section}>
          <SectionHeading>{exercise.name}</SectionHeading>
          {!!(exercise.block || exercise.tempo) && (
            <Text style={styles.detail}>
              {[
                exercise.block && blockName(workout.exercises.filter((e) => e.block === exercise.block).length),
                exercise.tempo && `Tempo ${exercise.tempo}`,
              ]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          )}
          {!!exercise.note && <Text style={styles.note}>{exercise.note}</Text>}
          <ListSection>
            {exercise.sets.map((set, j) => (
              <ListRow key={j} label={`Set ${j + 1}`} value={setText(set, units, amountUnit(exercise.exercise_id))} />
            ))}
          </ListSection>
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  summary: { alignSelf: 'stretch', flexGrow: 1, justifyContent: 'space-between', gap: space[12], padding: space[4] },
  when: { ...typography.title, color: colors.textPrimary, padding: space[1] },
  detail: { ...typography.label, color: colors.textMuted },
  private: { ...typography.label, color: colors.textMuted, textAlign: 'center' },
  note: { ...typography.body, color: colors.textSecondary },
});
