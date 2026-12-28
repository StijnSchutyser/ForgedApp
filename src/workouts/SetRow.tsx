import * as Haptics from 'expo-haptics';
import { Check, Minus, Plus, X } from 'lucide-react-native';
import { useRef, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type TextInputInstance } from 'react-native';

import NumberField from '../components/NumberField';
import { LARGE_HEIGHT } from '../components/PrimaryButton';
import { linear, stepColor } from '../design-system/gradient';
import { Icon } from '../design-system/Icon';
import { colors, gradients, icon, radius, space, touch, typography } from '../design-system/theme';
import { AMOUNT_LABEL, type AmountUnit } from '../exercises/amount';
import { amountText, type ExerciseTarget } from '../plans/targets';
import type { UnitSystem } from '../profile/types';
import { AMOUNT_STEP, completeSet, editSet, stepNumber, suggestion, weightStep } from './draft';
import { setText, shortSetText, unitLabel } from './format';
import type { DraftSet, LoggedSet } from './types';

const ios = Platform.OS === 'ios';

const SHORT_LABEL: Record<AmountUnit, string> = { reps: 'Reps', seconds: 'Sec', minutes: 'Min', steps: 'Stap' };
/** After the number in the large field. */
const SUFFIX: Record<AmountUnit, string> = { reps: 'reps', seconds: 'sec', minutes: 'min', steps: 'stappen' };

/** What still fits in the fields. */
const MAX_WEIGHT = 999.75;
const MAX_AMOUNT: Record<AmountUnit, number> = { reps: 9999, seconds: 9999, minutes: 1440, steps: 9999 };

type HeaderProps = { weight: boolean; unit: AmountUnit; units: UnitSystem; previous?: boolean };

/** Column titles above the first set. */
export function SetHeader({ weight, unit, units, previous = true }: HeaderProps) {
  return (
    <View style={styles.header} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={[styles.headerText, styles.index]}>Set</Text>
      <Text style={[styles.headerText, styles.previous]}>{previous && 'Vorige keer'}</Text>
      {weight && <Text style={[styles.headerText, styles.weight]}>{unitLabel(units)}</Text>}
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
  /** How many sets there are, for the colour of the check: pink for the first, amber for the last. */
  count: number;
  set: DraftSet;
  previous: LoggedSet | undefined;
  target: ExerciseTarget;
  /** Whether there is a weight to fill in. */
  weight: boolean;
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
    previousShort: previous ? shortSetText(previous, units, unit) : null,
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
  const { name, number, count, set, weight, unit, units, onRemove, onFocus, onBlur } = props;
  const color = stepColor(number - 1, count);
  const { amountField, toggle, previousText, previousShort, weightHint, amountHint, setWeight, setAmount } = useSet(props);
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
        {previousShort ?? (onRemove ? '' : '–')}
      </Text>
      {weight && (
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
          <View style={[styles.check, set.done && { backgroundColor: color, borderColor: color }]}>
            {set.done && <Icon icon={Check} size={ios ? icon.sizeSmall : CHECK - 4} color={colors.onBrand} />}
          </View>
        </Pressable>
      )}
    </View>
  );
}

type SteppedProps = {
  /** The exercise and the set, for screen readers. */
  name: string;
  unit: string;
  value: string;
  /** Where to start from as long as nothing was typed. */
  suggested: string;
  step: number;
  min: number;
  max: number;
  onChange: (value: string) => void;
  /** The field itself, for typing a number. */
  children: ReactNode;
};

/** A large field between − and +, to change a number with one thumb, without the keyboard. */
function Stepped({ name, unit, value, suggested, step, min, max, onChange, children }: SteppedProps) {
  // From a range like 5–10 it starts at the lowest number.
  const now = value || suggested.split('–')[0];

  function button(change: number) {
    const next = stepNumber(now, change, min, max);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${String(step).replace('.', ',')} ${unit} ${change < 0 ? 'minder' : 'meer'}`}
        accessibilityValue={{ text: now ? `${now} ${unit}` : 'nog niets' }}
        accessibilityState={{ disabled: next === null }}
        disabled={next === null}
        onPress={() => {
          if (ios) Haptics.selectionAsync();
          if (next !== null) onChange(next);
        }}
        android_ripple={{ color: colors.disabledFill }}
        style={({ pressed }) => [styles.step, pressed && styles.stepPressed]}
      >
        <Icon icon={change < 0 ? Minus : Plus} color={next === null ? colors.disabledContent : colors.textPrimary} />
      </Pressable>
    );
  }

  return (
    <View style={styles.fields}>
      {button(-step)}
      {children}
      {button(step)}
    </View>
  );
}

/** The set the user is doing now: large fields, and the one amber button of the screen. */
export function CurrentSet(props: Props) {
  const { name, number, set, weight, unit, units } = props;
  const { amountField, toggle, previousText, weightHint, amountHint, setWeight, setAmount } = useSet(props);
  const label = `${name}, set ${number}`;

  return (
    <View style={styles.currentEdge}>
      <View style={styles.current}>
        <View style={styles.currentHead}>
          <Text style={styles.currentTitle}>Set {number}</Text>
          {previousText && <Text style={styles.currentPrevious}>Vorige keer {previousText}</Text>}
        </View>
        {weight && (
          <Stepped
            name={label}
            unit={unitLabel(units)}
            value={set.weight}
            suggested={weightHint}
            step={weightStep(units)}
            min={0}
            max={MAX_WEIGHT}
            onChange={setWeight}
          >
            <NumberField
              size="large"
              unit={unitLabel(units)}
              style={styles.largeField}
              label={`${label}, gewicht in ${unitLabel(units)}`}
              value={set.weight}
              placeholder={weightHint}
              decimal
              onChangeText={setWeight}
            />
          </Stepped>
        )}
        <Stepped
          name={label}
          unit={SUFFIX[unit]}
          value={set.amount}
          suggested={amountHint}
          step={AMOUNT_STEP[unit]}
          min={1}
          max={MAX_AMOUNT[unit]}
          onChange={setAmount}
        >
          <NumberField
            ref={amountField}
            size="large"
            unit={SUFFIX[unit]}
            style={styles.largeField}
            label={`${label}, ${AMOUNT_LABEL[unit].toLowerCase()}`}
            value={set.amount}
            placeholder={amountHint}
            decimal={unit === 'minutes'}
            onChangeText={setAmount}
          />
        </Stepped>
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
    </View>
  );
}

/** Check mark: a 24pt circle on iOS, a Material checkbox (18dp plus border) on Android. */
const CHECK = ios ? 24 : 20;
/** As high as the large field in between. */
const STEP = space[12] + space[2];
const CURRENT = radius.md + space[1];
const EDGE = 1.5;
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
  indexDone: { color: colors.textPrimary },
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
  pressed: { opacity: 0.6 },
  // A thin edge from pink to amber.
  currentEdge: { marginVertical: space[1], padding: EDGE, borderRadius: CURRENT + EDGE, backgroundImage: linear(gradients.progress) },
  current: {
    gap: space[3],
    padding: space[3],
    borderRadius: CURRENT,
    backgroundColor: colors.surfaceFloat,
  },
  currentHead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: space[3] },
  currentTitle: { ...typography.headline, color: colors.textPrimary },
  currentPrevious: { ...typography.labelLg, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  fields: { flexDirection: 'row', gap: space[2] },
  largeField: { flex: 1 },
  step: {
    width: touch.android,
    height: STEP,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderControl,
    backgroundColor: colors.surfaceRaised,
    overflow: 'hidden',
  },
  stepPressed: { backgroundColor: colors.borderDivider },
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
