import { Eye, EyeOff } from 'lucide-react-native';
import { useState, type ComponentProps } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, space, touch, typography } from '../design-system/theme';
import TextField from './TextField';

type Props = Omit<ComponentProps<typeof TextField>, 'secureTextEntry' | 'trailing'>;

/** Password field with a button to read back what was typed. */
export default function PasswordField(props: Props) {
  const [shown, setShown] = useState(false);
  return (
    <TextField
      {...props}
      secureTextEntry={!shown}
      autoCapitalize="none"
      autoCorrect={false}
      trailing={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={shown ? 'Wachtwoord verbergen' : 'Wachtwoord tonen'}
          onPress={() => setShown((now) => !now)}
          hitSlop={{ left: space[2], right: space[3] }}
          style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
        >
          <Icon icon={shown ? EyeOff : Eye} size={icon.sizeInline} color={colors.textPrimary} />
          <Text style={styles.label}>{shown ? 'Verberg' : 'Toon'}</Text>
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    minHeight: Platform.OS === 'ios' ? touch.ios : touch.android,
  },
  label: { ...typography.labelLg, color: colors.textPrimary },
  pressed: { opacity: 0.6 },
});
