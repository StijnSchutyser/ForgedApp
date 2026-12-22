import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import { useRef, useState, type Ref } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, touch, typography } from '../design-system/theme';
import type { LogType } from '../exercises/types';
import type { UnitSystem } from '../profile/types';
import { completeSet, editSet, suggestion } from './draft';
import { setText, unitLabel } from './format';
import type { DraftSet, LoggedSet } from './types';

const ios = Platform.OS === 'ios';

const amountLabel = (logType: LogType) => (logType === 'time' ? 'Seconden' : 'Reps');

/** Column titles above the first set. */
export function SetHeader({ logType, units }: { logType: LogType; units: UnitSystem }) {
  return (
    <View style={styles.header} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={[styles.headerText, styles.index]}>Set</Text>
      <Text style={[styles.headerText, styles.previous]}>Vorige</Text>
      {logType === 'weight_reps' && <Text style={[styles.headerText, styles.weight]}>{unitLabel(units)}</Text>}
      <Text style={[styles.headerText, styles.amount]}>{logType === 'time' ? 'Sec' : 'Reps'}</Text>
      <Text style={[styles.headerText, styles.checkHeader]}>Klaar</Text>
    </View>
  );
}

type Props = {
  /** 1 for the first set. */
  number: number;
  set: DraftSet;
  previous: LoggedSet | undefined;
  logType: LogType;
  units: UnitSystem;
  onChange: (set: DraftSet) => void;
};

/**
 * One set in the log: number, last time's result, weight, reps and a check. The fields show last
 * time's numbers in grey; ticking the set off without typing takes those over.
 */
export default function SetRow({ number, set, previous, logType, units, onChange }: Props) {
  const amountField = useRef<TextInputInstance>(null);
  const hint = suggestion(previous, units);
  const previousText = previous ? setText(previous, units) : '–';

  function toggle() {
    if (set.done) return onChange({ ...set, done: false });
    const completed = completeSet(set, previous, units);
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
          onChangeText={(weight) => onChange(editSet(set, { weight }, units))}
        />
      )}
      <NumberField
        ref={amountField}
        style={styles.amount}
        label={`Set ${number}, ${amountLabel(logType).toLowerCase()}`}
        value={set.amount}
        placeholder={hint.amount}
        onChangeText={(amount) => onChange(editSet(set, { amount }, units))}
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

type NumberFieldProps = {
  ref?: Ref<TextInputInstance>;
  style: object;
  label: string;
  value: string;
  placeholder: string;
  decimal?: boolean;
  onChangeText: (text: string) => void;
};

function NumberField({ ref, style, label, value, placeholder, decimal = false, onChangeText }: NumberFieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      ref={ref}
      style={[styles.field, style, focused && styles.fieldFocused]}
      value={value}
      onChangeText={(text) => onChangeText(text.replace(decimal ? /[^\d.,]/g : /\D/g, ''))}
      placeholder={placeholder || '–'}
      placeholderTextColor={colors.textMuted}
      accessibilityLabel={label}
      keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
      keyboardAppearance="dark"
      selectionColor={colors.brandPrimary}
      cursorColor={colors.brandPrimary}
      selectTextOnFocus
      // 999,75 kg and 9999 reps are more than enough.
      maxLength={decimal ? 6 : 4}
      maxFontSizeMultiplier={1.3}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    />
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
  field: {
    ...typography.headline,
    // A line height makes typed text sit too low in a single-line field on iOS.
    lineHeight: undefined,
    fontVariant: ['tabular-nums'],
    height: ios ? touch.ios - space[1] : touch.android - space[1],
    paddingVertical: 0,
    paddingHorizontal: space[1],
    textAlign: 'center',
    color: colors.textPrimary,
    backgroundColor: colors.surfaceRaised,
    borderRadius: ios ? radius.sm : radius.xs,
    borderWidth: 2,
    borderColor: colors.surfaceRaised,
  },
  fieldFocused: { borderColor: ios ? colors.brandFocus : colors.brandPrimary },
  check: {
    width: CHECK,
    height: CHECK,
    borderRadius: ios ? radius.pill : radius.xs / 2,
    borderWidth: 2,
    borderColor: ios ? colors.borderControl : colors.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: { backgroundColor: colors.brandPrimary, borderColor: colors.brandPrimary },
});
