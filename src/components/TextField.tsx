import { CircleAlert, CircleX } from 'lucide-react-native';
import { useState, type ReactNode, type Ref } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, touch, typography } from '../design-system/theme';

const ios = Platform.OS === 'ios';

type Props = Omit<TextInputProps, 'style'> & {
  /** Name of the field; screen readers read it as the field's name. */
  label: string;
  /** What the user should do, e.g. "Vul een geldig e-mailadres in." Shown with an icon. */
  error?: string | null;
  /** Element at the right edge of the field, e.g. a show-password button. */
  trailing?: ReactNode;
  ref?: Ref<TextInputInstance>;
};

/**
 * Text field from the design system.
 * iOS: label above a rounded field in surface-raised, clear button while there is text.
 * Android (Material 3): outlined field, label on the border, amber when focused.
 */
export default function TextField({
  label,
  error,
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

  const borderColor = error
    ? colors.danger
    : focused
      ? ios
        ? colors.brandFocus
        : colors.brandPrimary
      : ios
        ? colors.surfaceRaised
        : colors.borderControl;

  return (
    <View style={styles.wrapper}>
      <Text
        style={[
          styles.label,
          !ios && styles.labelAndroid,
          !ios && focused && !error && { color: colors.brandPrimary },
          !ios && error && { color: colors.danger },
        ]}
        importantForAccessibility="no"
      >
        {label}
      </Text>
      <View style={[styles.field, { borderColor }, (focused || !!error) && styles.fieldActive]}>
        <TextInput
          style={[styles.input, rest.multiline && styles.multiline]}
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          accessibilityLabel={label}
          accessibilityHint={error ?? undefined}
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
      {error && <FieldMessage text={error} />}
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

const styles = StyleSheet.create({
  wrapper: { gap: space[1] },
  label: { ...typography.label, color: colors.textSecondary },
  // Android: the label sits on the outline, over the field's top edge.
  labelAndroid: {
    position: 'absolute',
    top: -space[2],
    left: space[3],
    zIndex: 1,
    paddingHorizontal: space[1],
    backgroundColor: colors.surfaceCanvas,
    ...typography.caption,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: ios ? touch.ios : 56,
    paddingHorizontal: space[4],
    borderWidth: ios ? 2 : 1,
    borderRadius: ios ? radius.sm : radius.xs,
    backgroundColor: ios ? colors.surfaceRaised : 'transparent',
  },
  fieldActive: { borderWidth: 2 },
  input: {
    ...(ios ? { ...typography.headline, fontFamily: typography.body.fontFamily } : typography.body),
    flex: 1,
    minHeight: ios ? touch.ios - 4 : 52,
    paddingVertical: 0,
    color: colors.textPrimary,
  },
  // Text that wraps starts at the top; this centres the first line in the field.
  multiline: { paddingTop: ios ? space[2] : space[4], paddingBottom: space[2], textAlignVertical: 'top' },
  message: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: ios ? 0 : space[4] },
  messageText: { ...typography.label, flex: 1, color: colors.danger },
});
