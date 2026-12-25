import { Repeat } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { Badge, ListRow, ListSection } from '../components/List';
import { Icon } from '../design-system/Icon';
import { colors, icon, space, typography } from '../design-system/theme';
import { amountUnit } from '../exercises/amount';
import { exerciseName } from '../exercises/library';
import type { UnitSystem } from '../profile/types';
import { dateText, setsText, setText } from '../workouts/format';
import { previousSets } from '../workouts/stats';
import type { Workout } from '../workouts/types';
import { blockName, groupBlocks } from './blocks';
import { lastDone } from './nextPlan';
import { restText, targetText, tidyTarget } from './targets';
import { exercisesInPart, exercisesText, PLAN_PARTS, plannedSets, type Plan, type PlanExercise } from './types';

type Props = { plan: Plan; workouts: Workout[]; units: UnitSystem };

/** A plan to read, just before training: only the parts that are filled in, with last time's weight. */
export default function PlanDetails({ plan, workouts, units }: Props) {
  const sets = plannedSets(plan);
  const last = lastDone(plan, workouts);
  const facts = [exercisesText(plan), sets > 0 && setsText(sets), last && `laatst op ${dateText(last)}`];

  function row(exercise: PlanExercise) {
    const { exercise_id, rest_seconds, block, note } = exercise;
    const unit = amountUnit(exercise_id);
    const best = previousSets(workouts, exercise_id)[0];
    const { tempo } = tidyTarget(exercise);
    const details = [
      best && `Vorige keer ${best.weight_kg ? setText(best, units, unit).split(' × ')[0] : setText(best, units, unit)}`,
      // The rest of a superset comes after the round, and is in its title.
      !block && (rest_seconds === 0 ? 'geen rust' : `rust ${restText(rest_seconds)}`),
      tempo && `tempo ${tempo}`,
    ].filter(Boolean);
    const line = details.join(' · ');
    return (
      <ListRow
        key={exercise_id}
        label={exerciseName(exercise_id)}
        detail={[line && line[0].toUpperCase() + line.slice(1), note].filter(Boolean).join('\n')}
        // "4 × 8" says enough for reps; the unit stays for time.
        value={targetText(exercise, unit).replace(/ reps$/, '') || undefined}
      />
    );
  }

  return (
    <>
      <View style={styles.head}>
        {plan.tags.length > 0 && (
          <View style={styles.tags}>
            {plan.tags.map((tag) => (
              <Badge key={tag} label={tag} />
            ))}
          </View>
        )}
        <Text style={styles.facts}>{facts.filter(Boolean).join(' · ')}</Text>
        {plan.description && <Text style={styles.description}>{plan.description}</Text>}
      </View>

      {PLAN_PARTS.map(({ key, label }) => {
        const groups = groupBlocks(exercisesInPart(plan.exercises, key));
        if (!groups.length) return null;
        return (
          <View key={key} style={styles.part}>
            <Text style={styles.partTitle} accessibilityRole="header">
              {label}
            </Text>
            {groups.map((group) => {
              const { block, exercise_id, rest_seconds } = group[0].item;
              return (
                <ListSection key={exercise_id}>
                  {!!block && (
                    <View style={styles.block}>
                      <Icon icon={Repeat} size={icon.sizeSmall} color={colors.brandPrimary} />
                      <Text style={styles.blockText}>
                        {blockName(group.length)}, na elkaar{rest_seconds === 0 ? ' zonder rust' : `, dan ${restText(rest_seconds)} rust`}
                      </Text>
                    </View>
                  )}
                  {group.map(({ item }) => row(item))}
                </ListSection>
              );
            })}
          </View>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[3] },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  facts: { ...typography.body, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  description: { ...typography.body, color: colors.textPrimary },
  part: { gap: space[3] },
  partTitle: { ...typography.headline, color: colors.textPrimary, paddingHorizontal: space[1] },
  block: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[4], paddingVertical: space[3] },
  blockText: { ...typography.label, flex: 1, color: colors.textSecondary },
});
