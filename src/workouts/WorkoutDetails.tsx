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
import { dateText, durationText, setText, timeText, volumeText } from './format';
import { setCount, volumeKg } from './stats';
import type { Workout } from './types';

/** A saved workout, to read: when it was, how much, and every set. */
export default function WorkoutDetails({ workout, units }: { workout: Workout; units: UnitSystem }) {
  const volume = volumeKg(workout);
  return (
    <>
      <Scene>
        <View style={styles.summary}>
          <Text style={styles.when}>
            {dateText(new Date(workout.started_at))}, {timeText(new Date(workout.started_at))}
          </Text>
          <FloatingPanel style={styles.stats}>
            <Stat label="Duur" value={durationText(workout.started_at, workout.finished_at)} />
            <Stat label="Sets" value={String(setCount(workout))} />
            {volume > 0 && <Stat wide label="Volume" value={volumeText(volume, units)} />}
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

function Stat({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <View style={[styles.stat, wide && styles.statWide]} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  summary: { alignSelf: 'stretch', flexGrow: 1, justifyContent: 'space-between', gap: space[12], padding: space[4] },
  when: { ...typography.title, color: colors.textPrimary, padding: space[1] },
  stats: { flexDirection: 'row' },
  stat: { flex: 1, gap: space[1] },
  statWide: { flex: 1.5 },
  statLabel: { ...typography.eyebrow, color: colors.textMuted },
  statValue: { ...typography.title, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  detail: { ...typography.label, color: colors.textMuted },
  private: { ...typography.label, color: colors.textMuted, textAlign: 'center' },
  note: { ...typography.body, color: colors.textSecondary },
});
