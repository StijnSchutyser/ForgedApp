import { Repeat } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { Badge, ListRow, ListSection } from '../components/List';
import PrimaryButton from '../components/PrimaryButton';
import SectionHeading from '../components/SectionHeading';
import { Icon } from '../design-system/Icon';
import { colors, icon, space, typography } from '../design-system/theme';
import { exerciseName } from '../exercises/library';
import type { UnitSystem } from '../profile/types';
import { dateText, setsSummary, setsText } from '../workouts/format';
import { previousSets } from '../workouts/stats';
import type { Workout } from '../workouts/types';
import { blockName, groupBlocks } from './blocks';
import { lastDone } from './nextPlan';
import { restText, targetText, targetUnit, tidyTarget } from './targets';
import { exercisesInPart, exercisesText, PLAN_PARTS, plannedSets, type Plan, type PlanExercise } from './types';

type Props = {
  plan: Plan;
  workouts: Workout[];
  units: UnitSystem;
  /** Lets the user choose exercises for the part "Client's choice", when the trainer asks for that. */
  onChoose?: () => void;
  /** While the choice is being saved. */
  choosing?: boolean;
};

const CHOICE_TEXT = 'Je Personal Trainer laat dit deel aan jou. Voeg hier zelf nog oefeningen toe.';

/** A plan to read, just before training: only the parts that are filled in, with every set of last time. */
export default function PlanDetails({ plan, workouts, units, onChoose, choosing = false }: Props) {
  const sets = plannedSets(plan);
  const lastTime = lastDone(plan, workouts);
  const facts = [exercisesText(plan), sets > 0 && setsText(sets), lastTime && `laatst op ${dateText(lastTime)}`];

  function row(exercise: PlanExercise) {
    const { exercise_id, block, note } = exercise;
    const unit = targetUnit(exercise_id, exercise);
    const previous = previousSets(workouts, exercise_id, plan.id);
    const { tempo } = tidyTarget(exercise);
    const options = [
      // The rest of a superset comes after the round, and is in its title.
      !block && (restText(exercise) === 'geen' ? 'geen rust' : `rust ${restText(exercise)}`),
      tempo && `tempo ${tempo}`,
    ]
      .filter(Boolean)
      .join(' · ');
    const last = previous.length > 0 && `Vorige keer ${setsSummary(previous, units, unit)}`;
    const about = [options && options[0].toUpperCase() + options.slice(1), note].filter(Boolean).join('\n');
    return (
      <ListRow
        key={exercise_id}
        label={exerciseName(exercise_id)}
        detail={last ? <Details text={[last, about].filter(Boolean).join('\n')} last={last} about={about} /> : about}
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
        const open = key === 'choice' && !!plan.client_choice && !!onChoose;
        if (!groups.length && !open) return null;
        return (
          <View key={key} style={styles.part}>
            <SectionHeading>{label}</SectionHeading>
            {open && <Text style={styles.description}>{CHOICE_TEXT}</Text>}
            {groups.map((group) => {
              const { block, exercise_id } = group[0].item;
              const rest = restText(group[0].item);
              return (
                <ListSection key={exercise_id}>
                  {!!block && (
                    <View style={styles.block}>
                      <Icon icon={Repeat} size={icon.sizeSmall} color={colors.brandPrimary} />
                      <Text style={styles.blockText}>
                        {blockName(group.length)}, na elkaar{rest === 'geen' ? ' zonder rust' : `, dan ${rest} rust`}
                      </Text>
                    </View>
                  )}
                  {group.map(({ item }) => row(item))}
                </ListSection>
              );
            })}
            {open && (
              <PrimaryButton
                label={groups.length ? 'Keuze aanpassen' : 'Oefeningen kiezen'}
                variant="secondary"
                onPress={onChoose}
                loading={choosing}
              />
            )}
          </View>
        );
      })}
    </>
  );
}

/** What was done last time stands out from what was asked. `text` is what a screen reader says. */
function Details({ last, about }: { text: string; last: string; about: string }) {
  return (
    <>
      <Text style={styles.last}>{last}</Text>
      {!!about && <Text style={styles.about}>{about}</Text>}
    </>
  );
}

const styles = StyleSheet.create({
  head: { gap: space[3] },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  facts: { ...typography.body, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  description: { ...typography.body, color: colors.textPrimary },
  last: { ...typography.caption, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  about: { ...typography.caption, color: colors.textMuted },
  part: { gap: space[3] },
  block: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[4], paddingVertical: space[3] },
  blockText: { ...typography.label, flex: 1, color: colors.textSecondary },
});
