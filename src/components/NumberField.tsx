import { useState, type Ref } from 'react';
import { Platform, StyleSheet, TextInput, type TextInputInstance } from 'react-native';

import { colors, radius, space, touch, typography } from '../design-system/theme';

const ios = Platform.OS === 'ios';

type Props = {
  ref?: Ref<TextInputInstance>;
  style: object;
  label: string;
  value: string;
  placeholder: string;
  decimal?: boolean;
  /** Default: 999,75 kg and 9999 reps are more than enough. */
  maxLength?: number;
  onChangeText: (text: string) => void;
};

/** A small field for a number in a row of fields: weight, reps, sets. The width comes from style. */
export default function NumberField({ ref, style, label, value, placeholder, decimal = false, maxLength, onChangeText }: Props) {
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
      maxLength={maxLength ?? (decimal ? 6 : 4)}
      maxFontSizeMultiplier={1.3}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    />
  );
}

const styles = StyleSheet.create({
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
});
