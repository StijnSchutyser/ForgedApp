import * as Haptics from 'expo-haptics';
import { Check, X } from 'lucide-react-native';
import { useRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type TextInputInstance } from 'react-native';

import NumberField from '../components/NumberField';
import { LARGE_HEIGHT } from '../components/PrimaryButton';
import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, touch, typography } from '../design-system/theme';
import { AMOUNT_LABEL, type AmountUnit } from '../exercises/amount';
import type { LogType } from '../exercises/types';
import { amountText, type ExerciseTarget } from '../plans/targets';
import type { UnitSystem } from '../profile/types';
import { completeSet, editSet, suggestion } from './draft';
import { setText, unitLabel } from './format';
import type { DraftSet, LoggedSet } from './types';

const ios = Platform.OS === 'ios';

const SHORT_LABEL: Record<AmountUnit, string> = { reps: 'Reps', seconds: 'Sec', minutes: 'Min' };
/** After the number in the large field. */
const SUFFIX: Record<AmountUnit, string> = { reps: 'reps', seconds: 'sec', minutes: 'min' };

type HeaderProps = { logType: LogType; unit: AmountUnit; units: UnitSystem; previous?: boolean };

/** Column titles above the first set. */
export function SetHeader({ logType, unit, units, previous = true }: HeaderProps) {
  return (
    <View style={styles.header} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={[styles.headerText, styles.index]}>Set</Text>
      <Text style={[styles.headerText, styles.previous]}>{previous && 'Vorige keer'}</Text>
      {logType === 'weight_reps' && <Text style={[styles.headerText, styles.weight]}>{unitLabel(units)}</Text>}
      <Text style={[styles.headerText, styles.amount]}>{SHORT_LABEL[unit]}</Text>
      <View style={styles.checkHeader} />
    </View>
  );
}

type Props = {
  /** Name of the exercise, so a screen reader says which set this is. */
  name: string;
  /** 1 for the first set. */
  number: number;
  set: DraftSet;
  previous: LoggedSet | undefined;
  target: ExerciseTarget;
  logType: LogType;
  unit: AmountUnit;
  units: UnitSystem;
  onChange: (set: DraftSet) => void;
  /** Shows a cross to remove the set, instead of the check. */
  onRemove?: () => void;
  /** While someone types in the row. */
  onFocus?: () => void;
  onBlur?: () => void;
};

/** What a set shows and does, whatever it looks like. */
function useSet({ number, set, previous, target, units, unit, onChange }: Props) {
  const amountField = useRef<TextInputInstance>(null);
  const hint = suggestion(previous, units, target, number - 1, unit);

  function toggle() {
    if (set.done) return onChange({ ...set, done: false });
    const completed = completeSet(set, previous, units, target, number - 1, unit);
    if (!completed) return amountField.current?.focus();
    if (ios) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm);
    onChange(completed);
  }

  return {
    amountField,
    toggle,
    previousText: previous ? setText(previous, units, unit) : null,
    weightHint: hint.weight,
    amountHint: hint.amount || amountText(target, number - 1, unit),
    setWeight: (weight: string) => onChange(editSet(set, { weight }, units, unit)),
    setAmount: (amount: string) => onChange(editSet(set, { amount }, units, unit)),
  };
}

/**
 * One set in the log: number, last time's result, weight, reps and a check. The fields show the
 * plan's or last time's numbers in grey; ticking the set off without typing takes those over.
 */
export default function SetRow(props: Props) {
  const { name, number, set, logType, unit, units, onRemove, onFocus, onBlur } = props;
  const { amountField, toggle, previousText, weightHint, amountHint, setWeight, setAmount } = useSet(props);
  const field = { size: onRemove ? ('normal' as const) : ('quiet' as const), onFocus, onBlur };

  return (
    <View style={styles.row}>
      <Text style={[styles.indexText, styles.index, set.done && !onRemove && styles.indexDone]}>{number}</Text>
      <Text
        style={[styles.previousText, styles.previous]}
        numberOfLines={1}
        adjustsFontSizeToFit
        accessibilityLabel={previousText ? `Vorige keer ${previousText}` : 'Nog geen vorige keer'}
      >
        {previousText ?? (onRemove ? '' : '–')}
      </Text>
      {logType === 'weight_reps' && (
        <NumberField
          {...field}
          style={styles.weight}
          label={`${name}, set ${number}, gewicht in ${unitLabel(units)}`}
          value={set.weight}
          placeholder={weightHint}
          decimal
          onChangeText={setWeight}
        />
      )}
      <NumberField
        {...field}
        ref={amountField}
        style={styles.amount}
        label={`${name}, set ${number}, ${AMOUNT_LABEL[unit].toLowerCase()}`}
        value={set.amount}
        placeholder={amountHint}
        decimal={unit === 'minutes'}
        onChangeText={setAmount}
      />
      {onRemove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${name}, set ${number} verwijderen`}
          onPress={onRemove}
          style={({ pressed }) => [styles.checkCell, pressed && styles.pressed]}
        >
          <Icon icon={X} size={icon.sizeInline} color={colors.textSecondary} />
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={`${name}, set ${number} klaar`}
          accessibilityState={{ checked: set.done }}
          onPress={toggle}
          style={styles.checkCell}
        >
          <View style={[styles.check, set.done && styles.checkDone]}>
            {set.done && <Icon icon={Check} size={ios ? icon.sizeSmall : CHECK - 4} color={colors.onBrand} />}
          </View>
        </Pressable>
      )}
    </View>
  );
}

/** The set the user is doing now: large fields, and the one amber button of the screen. */
export function CurrentSet(props: Props) {
  const { name, number, set, logType, unit, units } = props;
  const { amountField, toggle, previousText, weightHint, amountHint, setWeight, setAmount } = useSet(props);

  return (
    <View style={styles.current}>
      <View style={styles.currentHead}>
        <Text style={styles.currentTitle}>Set {number}</Text>
        {previousText && <Text style={styles.currentPrevious}>Vorige keer {previousText}</Text>}
      </View>
      <View style={styles.fields}>
        {logType === 'weight_reps' && (
          <NumberField
            size="large"
            unit={unitLabel(units)}
            style={styles.largeField}
            label={`${name}, set ${number}, gewicht in ${unitLabel(units)}`}
            value={set.weight}
            placeholder={weightHint}
            decimal
            onChangeText={setWeight}
          />
        )}
        <NumberField
          ref={amountField}
          size="large"
          unit={SUFFIX[unit]}
          style={styles.largeField}
          label={`${name}, set ${number}, ${AMOUNT_LABEL[unit].toLowerCase()}`}
          value={set.amount}
          placeholder={amountHint}
          decimal={unit === 'minutes'}
          onChangeText={setAmount}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name}, set ${number} klaar`}
        onPress={toggle}
        android_ripple={{ color: colors.disabledFill }}
        style={({ pressed }) => [styles.done, pressed && styles.donePressed]}
      >
        <Icon icon={Check} size={icon.sizeInline} color={colors.onBrand} />
        <Text style={styles.doneText}>Set {number} klaar</Text>
      </Pressable>
    </View>
  );
}

/** Check mark: a 24pt circle on iOS, a Material checkbox (18dp plus border) on Android. */
const CHECK = ios ? 24 : 20;
const ROW = ios ? touch.ios + space[1] : touch.android + space[1];

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingBottom: space[1] },
  headerText: { ...typography.label, color: colors.textMuted, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: ROW },
  index: { width: space[8], textAlign: 'center' },
  previous: { flex: 1, textAlign: 'left' },
  weight: { width: space[12] + space[4] },
  amount: { width: space[12] + space[1] },
  checkCell: {
    width: ios ? touch.ios : touch.android,
    minHeight: ios ? touch.ios : touch.android,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkHeader: { width: ios ? touch.ios : touch.android },
  indexText: { ...typography.headline, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  indexDone: { color: colors.brandPrimary },
  previousText: { ...typography.labelLg, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  check: {
    width: CHECK,
    height: CHECK,
    borderRadius: ios ? radius.pill : radius.xs / 2,
    borderWidth: ios ? 1 : 2,
    borderColor: ios ? colors.borderControl : colors.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: { backgroundColor: colors.brandPrimary, borderColor: colors.brandPrimary },
  pressed: { opacity: 0.6 },
  current: {
    gap: space[3],
    marginVertical: space[1],
    padding: space[3],
    borderRadius: radius.md + space[1],
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    backgroundColor: colors.surfaceRaised,
  },
  currentHead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: space[3] },
  currentTitle: { ...typography.headline, color: colors.textPrimary },
  currentPrevious: { ...typography.labelLg, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  fields: { flexDirection: 'row', gap: space[2] },
  largeField: { flex: 1 },
  done: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    height: LARGE_HEIGHT,
    borderRadius: radius.md,
    backgroundColor: colors.brandPrimary,
    overflow: 'hidden',
  },
  donePressed: { backgroundColor: colors.brandPressed },
  doneText: { ...typography.headline, color: colors.onBrand },
});
