import { CircleX, Search } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, touch, typography } from '../design-system/theme';

const ios = Platform.OS === 'ios';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  /** Also what screen readers call the field. */
  placeholder: string;
};

/**
 * Search field in the brand's own style: the thin Lucide icon and Inter Regular. The system search
 * bar draws a heavier icon and text, and neither can be changed.
 */
export default function SearchField({ value, onChangeText, placeholder }: Props) {
  return (
    <View style={styles.field}>
      <Icon icon={Search} size={icon.sizeInline} color={colors.textMuted} />
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={placeholder}
        accessibilityRole="search"
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardAppearance="dark"
        selectionColor={colors.brandPrimary}
        cursorColor={colors.brandPrimary}
      />
      {value !== '' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Zoekopdracht wissen"
          onPress={() => onChangeText('')}
          hitSlop={space[3]}
        >
          <Icon icon={CircleX} size={icon.sizeInline} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    height: ios ? touch.ios : touch.android,
    paddingHorizontal: space[3],
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderControl,
    backgroundColor: colors.surfaceRaised,
  },
  input: {
    ...typography.body,
    // A line height makes typed text sit too low in a single-line field on iOS.
    lineHeight: undefined,
    flex: 1,
    height: '100%',
    paddingVertical: 0,
    color: colors.textPrimary,
  },
});
