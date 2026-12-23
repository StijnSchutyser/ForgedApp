import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import { useRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type TextInputInstance } from 'react-native';

import NumberField from '../components/NumberField';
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

/** Column titles above the first set. */
export function SetHeader({ logType, unit, units }: { logType: LogType; unit: AmountUnit; units: UnitSystem }) {
  return (
    <View style={styles.header} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={[styles.headerText, styles.index]}>Set</Text>
      <Text style={[styles.headerText, styles.previous]}>Vorige</Text>
      {logType === 'weight_reps' && <Text style={[styles.headerText, styles.weight]}>{unitLabel(units)}</Text>}
      <Text style={[styles.headerText, styles.amount]}>{SHORT_LABEL[unit]}</Text>
      <Text style={[styles.headerText, styles.checkHeader]}>Klaar</Text>
    </View>
  );
}

type Props = {
  /** 1 for the first set. */
  number: number;
  set: DraftSet;
  previous: LoggedSet | undefined;
  target: ExerciseTarget;
  logType: LogType;
  unit: AmountUnit;
  units: UnitSystem;
  onChange: (set: DraftSet) => void;
};

/**
 * One set in the log: number, last time's result, weight, reps and a check. The fields show the
 * plan's or last time's numbers in grey; ticking the set off without typing takes those over.
 */
export default function SetRow({ number, set, previous, target, logType, unit, units, onChange }: Props) {
  const amountField = useRef<TextInputInstance>(null);
  const hint = suggestion(previous, units, target, number - 1, unit);
  const previousText = previous ? setText(previous, units, unit) : '–';

  function toggle() {
    if (set.done) return onChange({ ...set, done: false });
    const completed = completeSet(set, previous, units, target, number - 1, unit);
    if (!completed) return amountField.current?.focus();
    if (ios) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm);
    onChange(completed);
  }

  return (
    <View style={styles.row}>
      <Text style={[styles.indexText, styles.index, set.done && styles.indexDone]}>{number}</Text>
      <Text
        style={[styles.previousText, styles.previous]}
        numberOfLines={1}
        adjustsFontSizeToFit
        accessibilityLabel={previous ? `Vorige keer ${previousText}` : 'Nog geen vorige keer'}
      >
        {previousText}
      </Text>
      {logType === 'weight_reps' && (
        <NumberField
          style={styles.weight}
          label={`Set ${number}, gewicht in ${unitLabel(units)}`}
          value={set.weight}
          placeholder={hint.weight}
          decimal
          onChangeText={(weight) => onChange(editSet(set, { weight }, units, unit))}
        />
      )}
      <NumberField
        ref={amountField}
        style={styles.amount}
        label={`Set ${number}, ${AMOUNT_LABEL[unit].toLowerCase()}`}
        value={set.amount}
        placeholder={hint.amount || amountText(target, number - 1, unit)}
        decimal={unit === 'minutes'}
        onChangeText={(amount) => onChange(editSet(set, { amount }, units, unit))}
      />
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={`Set ${number} klaar`}
        accessibilityState={{ checked: set.done }}
        onPress={toggle}
        style={styles.checkCell}
      >
        <View style={[styles.check, set.done && styles.checkDone]}>
          {set.done && <Icon icon={Check} size={ios ? icon.sizeSmall : CHECK - 4} color={colors.onBrand} />}
        </View>
      </Pressable>
    </View>
  );
}

/** Check mark: a 24pt circle on iOS, a Material checkbox (18dp plus border) on Android. */
const CHECK = ios ? 24 : 20;
const ROW = ios ? touch.ios + space[2] : 56;

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingBottom: space[1] },
  headerText: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: ROW },
  index: { width: space[8], textAlign: 'center' },
  previous: { flex: 1, textAlign: 'left' },
  weight: { width: space[12] + space[6] },
  amount: { width: space[12] + space[3] },
  checkCell: {
    width: ios ? touch.ios : touch.android,
    minHeight: ios ? touch.ios : touch.android,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkHeader: { width: ios ? touch.ios : touch.android },
  indexText: { ...typography.headline, fontVariant: ['tabular-nums'], color: colors.textSecondary },
  indexDone: { color: colors.brandPrimary },
  previousText: { ...typography.label, fontVariant: ['tabular-nums'], color: colors.textMuted },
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
});
