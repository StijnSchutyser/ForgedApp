import { useState, type Ref } from 'react';
import { Platform, StyleSheet, Text, TextInput, useWindowDimensions, View, type TextInputInstance } from 'react-native';

import { colors, radius, space, touch, typography } from '../design-system/theme';

const ios = Platform.OS === 'ios';

type Props = {
  ref?: Ref<TextInputInstance>;
  style: object;
  label: string;
  value: string;
  placeholder: string;
  decimal?: boolean;
  /** For a time: "1030" or "10:30". */
  time?: boolean;
  /** Default: 999,75 kg and 9999 reps are more than enough. */
  maxLength?: number;
  /**
   * quiet: a number in a row that is done or still has to come; the edge shows while typing.
   * large: the numbers of the set the user is doing now.
   * hero: the one number a screen is about.
   */
  size?: 'normal' | 'quiet' | 'large' | 'hero';
  /** Shown in a large field, after the number: "kg". The label says it to screen readers. */
  unit?: string;
  onChangeText: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
};

/** A small field for a number in a row of fields: weight, reps, sets. The width comes from style. */
export default function NumberField({
  ref,
  style,
  label,
  value,
  placeholder,
  decimal = false,
  time = false,
  maxLength,
  size = 'normal',
  unit,
  onChangeText,
  onFocus,
  onBlur,
}: Props) {
  const [focused, setFocused] = useState(false);
  const narrow = useWindowDimensions().width < NARROW;
  // A long word such as "stappen" needs more room than "kg".
  const room = unit && unit.length > 4 ? UNIT + space[6] : UNIT;
  const field = (
    <TextInput
      ref={ref}
      style={[styles.field, size !== 'normal' && styles[size], unit ? { paddingLeft: narrow ? space[1] : room, paddingRight: narrow ? room - space[1] : room } : style, focused && styles.fieldFocused]}
      value={value}
      onChangeText={(text) => onChangeText(text.replace(time ? /[^\d:.]/g : decimal ? /[^\d.,]/g : /\D/g, ''))}
      placeholder={placeholder || '–'}
      // In the large field it is a number to take over, not an example.
      placeholderTextColor={size === 'large' && placeholder ? colors.textPrimary : colors.textMuted}
      accessibilityLabel={label}
      keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
      keyboardAppearance="dark"
      selectionColor={colors.brandPrimary}
      cursorColor={colors.brandPrimary}
      selectTextOnFocus
      maxLength={maxLength ?? (time ? 5 : decimal ? 6 : 4)}
      maxFontSizeMultiplier={1.3}
      onFocus={() => {
        setFocused(true);
        onFocus?.();
      }}
      onBlur={() => {
        setFocused(false);
        onBlur?.();
      }}
    />
  );
  if (!unit) return field;
  return (
    <View style={style}>
      {field}
      <View style={[styles.unit, { width: room }]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={styles.unitText} maxFontSizeMultiplier={1.3}>
          {unit}
        </Text>
      </View>
    </View>
  );
}

/** Room for the unit at the right of a large field; the same at the left keeps the number centred. */
const UNIT = space[12];
/** On a small phone the number needs that room at the left. */
const NARROW = 360;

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
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderControl,
    // The edge shows the focus; a browser would draw a second one.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  quiet: { backgroundColor: 'transparent', borderColor: 'transparent' },
  large: {
    ...typography.title,
    lineHeight: undefined,
    height: space[12] + space[2],
    backgroundColor: colors.surfaceCanvas,
  },
  hero: { ...typography.metric, lineHeight: undefined, height: space[12] + space[8], borderRadius: radius.md },
  unit: { position: 'absolute', right: 0, top: 0, bottom: 0, justifyContent: 'center' },
  unitText: { ...typography.body, color: colors.textSecondary },
  fieldFocused: { borderWidth: 2, borderColor: ios ? colors.brandFocus : colors.brandPrimary },
});
