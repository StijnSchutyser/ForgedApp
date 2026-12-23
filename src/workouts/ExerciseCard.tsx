import { Dumbbell, Ellipsis, EllipsisVertical, Plus, SlidersHorizontal } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { openActionSheet } from '../components/ActionSheet';
import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, touch, typography } from '../design-system/theme';
import ExerciseOptions, { type Partner } from '../plans/ExerciseOptions';
import RepsFields from '../plans/RepsFields';
import { optionsText, targetText, withSets } from '../plans/targets';
import type { UnitSystem } from '../profile/types';
import { EMPTY_SET, fullTarget, unitOf } from './draft';
import SetRow, { SetHeader } from './SetRow';
import type { DraftExercise, LoggedSet } from './types';

const ios = Platform.OS === 'ios';

type Props = {
  exercise: DraftExercise;
  /** The sets of the last time the user did this exercise. */
  previous: LoggedSet[];
  units: UnitSystem;
  onChange: (exercise: DraftExercise) => void;
  onRemove: () => void;
  /** The exercises it can make a superset with. */
  partners: Partner[];
};

/** One exercise in the workout: its sets, a counter, and buttons to add a set and for the options. Goes in a card. */
export default function ExerciseCard({ exercise, previous, units, onChange, onRemove, partners }: Props) {
  const [open, setOpen] = useState(false);
  const { name, logType, sets } = exercise;
  // A pyramid has a number of reps for every set, also for ones added during the workout.
  const asked = fullTarget(exercise.target);
  const target = asked.reps_per_set ? withSets(asked, sets.length) : asked;
  const unit = unitOf(exercise);
  const inBlock = !!exercise.block;
  const goal = targetText(target, unit);
  const summary = optionsText(target, inBlock);
  const done = sets.filter((s) => s.done).length;
  const complete = done === sets.length;

  function addSet() {
    // The next set usually has the same numbers.
    const last = sets[sets.length - 1];
    onChange({ ...exercise, sets: [...sets, last ? { ...last, done: false } : EMPTY_SET] });
  }

  function openMenu() {
    openActionSheet({
      icon: Dumbbell,
      title: name,
      actions: [
        ...(sets.length > 1
          ? [
              {
                label: 'Laatste set verwijderen',
                variant: 'plain' as const,
                onPress: () => onChange({ ...exercise, sets: sets.slice(0, -1) }),
              },
            ]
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
          {!!goal && <Text style={styles.goal}>Doel: {goal}</Text>}
          {!!summary && <Text style={styles.summary}>{summary}</Text>}
          {!!target.note && !open && <Text style={styles.note}>{target.note}</Text>}
        </View>
        <View
          style={[styles.counter, complete && styles.counterComplete]}
          accessible
          accessibilityLabel={`${done} van ${sets.length} sets klaar`}
        >
          <Text style={[styles.counterText, complete && styles.counterTextComplete]}>
            {done}/{sets.length}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Opties voor ${name}`}
          onPress={openMenu}
          hitSlop={((ios ? touch.ios : touch.android) - icon.size) / 2}
        >
          <Icon icon={ios ? Ellipsis : EllipsisVertical} color={colors.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.sets}>
        <SetHeader logType={logType} unit={unit} units={units} />
        {sets.map((set, i) => (
          <View key={i}>
            {ios && i > 0 && <View style={styles.divider} />}
            <SetRow
              number={i + 1}
              set={set}
              previous={previous[i]}
              target={target}
              logType={logType}
              unit={unit}
              units={units}
              onChange={(next) => onChange({ ...exercise, sets: sets.map((s, j) => (j === i ? next : s)) })}
            />
          </View>
        ))}
      </View>

      {open && (
        <View style={styles.options}>
          <ExerciseOptions
            name={name}
            timed={unit !== 'reps'}
            target={target}
            onChange={(next) => onChange({ ...exercise, target: next })}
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

      <View style={[styles.foot, ios && styles.footLine]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Set toevoegen aan ${name}`}
          onPress={addSet}
          android_ripple={{ color: colors.disabledFill }}
          style={({ pressed }) => [styles.add, ios && pressed && styles.pressed]}
        >
          <Icon icon={Plus} size={icon.sizeInline} color={colors.textPrimary} />
          <Text style={styles.addText}>Set toevoegen</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Rust, tempo en meer voor ${name}`}
          accessibilityState={{ expanded: open }}
          onPress={() => setOpen(!open)}
          android_ripple={{ color: colors.disabledFill }}
          style={({ pressed }) => [styles.add, ios && pressed && styles.pressed]}
        >
          {!open && <Icon icon={SlidersHorizontal} size={icon.sizeInline} color={colors.textPrimary} />}
          <Text style={styles.addText}>{open ? 'Sluiten' : 'Opties'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[4], paddingBottom: space[3] },
  title: { ...typography.headline, color: colors.textPrimary },
  titles: { flex: 1, gap: space[1] },
  goal: { ...typography.label, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  summary: { ...typography.caption, fontVariant: ['tabular-nums'], color: colors.textMuted },
  note: { ...typography.body, color: colors.textSecondary },
  counter: {
    paddingHorizontal: space[2],
    paddingVertical: space[1],
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
  },
  counterComplete: { backgroundColor: colors.success },
  counterText: { ...typography.label, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  counterTextComplete: { color: colors.onStatus },
  sets: { paddingHorizontal: space[2], paddingBottom: space[2] },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: space[2], backgroundColor: colors.borderDivider },
  options: { paddingHorizontal: space[4], paddingBottom: space[4] },
  foot: { flexDirection: 'row' },
  footLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderDivider },
  add: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    minHeight: ios ? touch.ios : touch.android,
    paddingHorizontal: space[2],
  },
  pressed: { backgroundColor: colors.surfaceRaised },
  addText: { ...typography.headline, color: colors.textPrimary },
});
