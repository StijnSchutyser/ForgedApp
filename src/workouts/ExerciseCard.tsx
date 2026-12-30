import { Check, ChevronDown, ChevronUp, Dumbbell, Ellipsis, EllipsisVertical, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { openActionSheet } from '../components/ActionSheet';
import { Icon } from '../design-system/Icon';
import { linear } from '../design-system/gradient';
import { colors, gradients, icon, radius, space, touch, typography } from '../design-system/theme';
import { countUnits, takesWeight } from '../exercises/amount';
import { findExercise } from '../exercises/library';
import ExerciseOptions, { type Partner } from '../plans/ExerciseOptions';
import RepsFields from '../plans/RepsFields';
import { optionsText, targetText, withSets } from '../plans/targets';
import type { UnitSystem } from '../profile/types';
import { EMPTY_SET, fullTarget, unitOf, withTarget } from './draft';
import SetRow, { CurrentSet, SetHeader } from './SetRow';
import type { DraftExercise, LoggedSet } from './types';

const ios = Platform.OS === 'ios';

/** The next set usually has the same numbers. */
export function withExtraSet(exercise: DraftExercise, done = false): DraftExercise {
  const last = exercise.sets.at(-1);
  return { ...exercise, sets: [...exercise.sets, last ? { weight: last.weight, amount: last.amount, done } : { ...EMPTY_SET, done }] };
}

type Props = {
  exercise: DraftExercise;
  /** The sets of last time; see previousSets(). */
  previous: LoggedSet[];
  units: UnitSystem;
  /** The place of the set the user is doing now, when that is in this exercise. */
  current: number | null;
  onChange: (exercise: DraftExercise) => void;
  onRemove: () => void;
  onRemoveSet: (set: number) => void;
  /** The exercises it can make a superset with. */
  partners: Partner[];
  /** Folds the card; only for an exercise the user opened to look at. */
  onClose?: () => void;
};

/** One exercise in the workout: its sets, with the one the user is doing now in large. Goes in a card. */
export default function ExerciseCard({ exercise, previous, units, current, onChange, onRemove, onRemoveSet, partners, onClose }: Props) {
  /** What the three dots opened: the options, or crosses to remove sets. */
  const [panel, setPanel] = useState<'options' | 'remove' | null>(null);
  // Emptying a field makes a set not done, but the row stays as it is while someone types in it.
  const [typing, setTyping] = useState<number | null>(null);
  const { name, sets } = exercise;
  const weight = takesWeight(exercise.exerciseId, exercise.logType);
  // A pyramid has a number of reps for every set, also for ones added during the workout.
  const asked = fullTarget(exercise.target);
  const target = asked.reps_per_set ? withSets(asked, sets.length) : asked;
  const unit = unitOf(exercise);
  const inBlock = !!exercise.block;
  const goal = targetText(target, unit);
  const summary = [goal && `Doel ${goal}`, optionsText(target, inBlock)].filter(Boolean).join(' · ');
  const removing = panel === 'remove';

  function openMenu() {
    openActionSheet({
      icon: Dumbbell,
      title: name,
      actions: [
        { label: 'Reps, rust en meer', variant: 'plain', onPress: () => setPanel('options') },
        ...(sets.length > 1
          ? [{ label: 'Sets verwijderen', variant: 'plain' as const, onPress: () => setPanel('remove') }]
          : []),
        { label: 'Oefening verwijderen', variant: 'destructive', onPress: onRemove },
      ],
    });
  }

  return (
    <View>
      <View style={styles.head}>
        <View style={styles.titles}>
          <Text style={styles.title} accessibilityRole="header">
            {name}
          </Text>
          {/* A capital only at the start of the line. */}
          {!!summary && <Text style={styles.summary}>{summary.replace(/ · ([GR])/, (_, first) => ` · ${first.toLowerCase()}`)}</Text>}
          {!!target.note && panel !== 'options' && <Text style={styles.note}>{target.note}</Text>}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Opties voor ${name}`}
          onPress={openMenu}
          hitSlop={SLOP}
        >
          <Icon icon={ios ? Ellipsis : EllipsisVertical} color={colors.textPrimary} />
        </Pressable>
        {onClose && (
          <Pressable accessibilityRole="button" accessibilityLabel={`${name} inklappen`} onPress={onClose} hitSlop={SLOP}>
            <Icon icon={ChevronUp} color={colors.textMuted} />
          </Pressable>
        )}
      </View>

      {panel === 'options' && (
        <View style={styles.options}>
          <ExerciseOptions
            name={name}
            unit={unit}
            // What is done stays what it was: seconds don't become steps or reps.
            units={sets.some((set) => set.done) ? [] : countUnits(findExercise(exercise.exerciseId))}
            target={target}
            onChange={(next) => onChange(withTarget(exercise, next))}
            inBlock={inBlock}
            partners={partners}
            reps={
              <RepsFields
                name={name}
                unit={unit}
                target={target}
                onChange={(next) => onChange({ ...exercise, target: next })}
              />
            }
          />
        </View>
      )}

      <View style={styles.sets}>
        {/* The large set names its own numbers. */}
        {(sets.length > 1 || current === null || removing) && <SetHeader weight={weight} unit={unit} units={units} />}
        {sets.map((set, i) => {
          const Row = i === current && typing !== i && !removing ? CurrentSet : SetRow;
          return (
            <Row
              key={i}
              name={name}
              number={i + 1}
              count={exercise.sets.length}
              set={set}
              previous={previous[i]}
              target={target}
              weight={weight}
              unit={unit}
              units={units}
              onChange={(next) => onChange({ ...exercise, sets: sets.map((s, j) => (j === i ? next : s)) })}
              onRemove={removing && sets.length > 1 ? () => onRemoveSet(i) : undefined}
              onFocus={() => setTyping(i)}
              onBlur={() => setTyping((now) => (now === i ? null : now))}
            />
          );
        })}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={panel ? `Klaar met ${name} aanpassen` : `Set toevoegen aan ${name}`}
        onPress={() => (panel ? setPanel(null) : onChange(withExtraSet(exercise)))}
        android_ripple={{ color: colors.disabledFill }}
        style={({ pressed }) => [styles.foot, ios && pressed && styles.pressed]}
      >
        <Icon icon={panel ? Check : Plus} size={icon.sizeInline} color={colors.textPrimary} />
        <Text style={styles.footText}>{panel ? 'Klaar met aanpassen' : 'Set toevoegen'}</Text>
      </Pressable>
    </View>
  );
}

type FoldedProps = {
  name: string;
  /** "Superset met Lateral raise" */
  detail?: string;
  done: number;
  total: number;
  onOpen: () => void;
};

/** An exercise the user finished or still has to do, on one line. A tap opens it. */
export function FoldedExercise({ name, detail, done, total, onOpen }: FoldedProps) {
  const complete = total > 0 && done === total;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[name, detail, `${done} van ${total} sets klaar`].filter(Boolean).join(', ')}
      accessibilityHint={complete ? 'Toont de sets' : 'Gaat verder met deze oefening'}
      onPress={onOpen}
      android_ripple={{ color: colors.disabledFill }}
      style={({ pressed }) => [styles.folded, ios && pressed && styles.pressed]}
    >
      {complete && (
        <View style={styles.tick}>
          <Icon icon={Check} size={icon.sizeSmall} color={colors.onBrand} />
        </View>
      )}
      <View style={styles.titles}>
        <Text style={styles.foldedName}>{name}</Text>
        {detail && <Text style={styles.foldedDetail}>{detail}</Text>}
      </View>
      <Text style={styles.count}>
        {done} van {total}
      </Text>
      <Icon icon={ChevronDown} size={icon.sizeInline} color={colors.textMuted} />
    </Pressable>
  );
}

const TARGET = ios ? touch.ios : touch.android;
const SLOP = (TARGET - icon.size) / 2;

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: space[4], padding: space[4], paddingBottom: space[3] },
  title: { ...typography.title, color: colors.textPrimary },
  titles: { flex: 1, gap: space[1] / 2 },
  summary: { ...typography.body, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  note: { ...typography.body, color: colors.textSecondary },
  sets: { paddingHorizontal: space[2], paddingBottom: space[2] },
  options: { paddingHorizontal: space[4], paddingBottom: space[4] },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    minHeight: touch.android,
    paddingHorizontal: space[2],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderDivider,
  },
  pressed: { backgroundColor: colors.surfaceRaised },
  footText: { ...typography.headline, color: colors.textPrimary },
  folded: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: space[12] + space[2],
    paddingHorizontal: space[4],
    paddingVertical: space[3],
  },
  foldedName: { ...typography.headline, fontFamily: typography.body.fontFamily, color: colors.textPrimary },
  foldedDetail: { ...typography.label, color: colors.textMuted },
  count: { ...typography.labelLg, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  tick: {
    width: space[6],
    height: space[6],
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: linear(gradients.tile),
  },
});
