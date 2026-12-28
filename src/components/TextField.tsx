import { CircleAlert, CircleX } from 'lucide-react-native';
import { useState, type ReactNode, type Ref } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, touch, typography } from '../design-system/theme';

const ios = Platform.OS === 'ios';

type Props = Omit<TextInputProps, 'style'> & {
  /** Name of the field; screen readers read it as the field's name. */
  label: string;
  /** When the screen already shows the label above the field. */
  hideLabel?: boolean;
  /** What the user should do, e.g. "Vul een geldig e-mailadres in." Shown with an icon. */
  error?: string | null;
  /** Red edge without a text of its own, when one message covers several fields. */
  invalid?: boolean;
  /** What a good answer looks like, under the field: "Minstens 6 tekens". Makes way for an error. */
  hint?: string;
  /** Element at the right edge of the field, e.g. a show-password button. */
  trailing?: ReactNode;
  ref?: Ref<TextInputInstance>;
};

/**
 * Text field from the design system.
 * The label sits above a rounded field in surface-raised, on both platforms, so a field also works
 * on a card or panel. iOS adds the clear button while there is text.
 */
export default function TextField({
  label,
  hideLabel = false,
  error,
  invalid = false,
  hint,
  trailing,
  value,
  onChangeText,
  onFocus,
  onBlur,
  editable = true,
  ...rest
}: Props) {
  const [focused, setFocused] = useState(false);
  const showClear = ios && !trailing && editable && focused && !!value;

  const borderColor = error || invalid ? colors.danger : focused ? colors.brandFocus : colors.borderControl;
  // Thicker while typing or wrong; the text stays in place because the padding gives way.
  const borderWidth = error || invalid || focused ? BORDER : BORDER / 2;

  return (
    <View style={styles.wrapper}>
      {!hideLabel && (
        <Text style={styles.label} importantForAccessibility="no">
          {label}
        </Text>
      )}
      <View style={[styles.field, { borderColor, borderWidth, paddingHorizontal: space[4] + BORDER - borderWidth }]}>
        <TextInput
          style={[styles.input, rest.multiline && styles.multiline]}
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.brandPrimary}
          cursorColor={colors.brandPrimary}
          keyboardAppearance="dark"
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
        {showClear && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${label} wissen`}
            onPress={() => onChangeText?.('')}
            hitSlop={space[3]}
          >
            <Icon icon={CircleX} size={icon.sizeInline} color={colors.textMuted} />
          </Pressable>
        )}
        {trailing}
      </View>
      {error ? <FieldMessage text={error} /> : hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

/** An error under a field or form: always icon plus text, never colour alone. */
export function FieldMessage({ text }: { text: string }) {
  return (
    <View style={styles.message} accessibilityRole="alert">
      <Icon icon={CircleAlert} size={icon.sizeSmall} color={colors.danger} />
      <Text style={styles.messageText}>{text}</Text>
    </View>
  );
}

/** 48 on iOS, 56 on Android (Material 3). */
const HEIGHT = ios ? touch.ios + space[1] : 56;
const BORDER = 2;

const styles = StyleSheet.create({
  wrapper: { gap: space[2] },
  label: { ...typography.label, color: colors.textSecondary },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: HEIGHT,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
  },
  input: {
    ...typography.headline,
    fontFamily: typography.body.fontFamily,
    flex: 1,
    // A browser otherwise keeps a field at least some twenty letters wide.
    minWidth: 0,
    minHeight: HEIGHT - BORDER * 2,
    paddingVertical: 0,
    color: colors.textPrimary,
    // The edge around it already shows the focus; a browser would draw a second one.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  // Text that wraps starts at the top; this centres the first line in the field.
  multiline: { paddingTop: space[3], paddingBottom: space[2], textAlignVertical: 'top' },
  hint: { ...typography.caption, color: colors.textMuted },
  message: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  messageText: { ...typography.label, flex: 1, color: colors.danger },
});
