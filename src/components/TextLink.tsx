import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { colors, space, touch, typography } from '../design-system/theme';

type Props = {
  label: string;
  /** For screen readers, when the label alone doesn't say enough. */
  accessibilityLabel?: string;
  /** For a link that opens and closes something. */
  expanded?: boolean;
  onPress: () => void;
};

/** A small action in a card, as text only: "Opties", "Losmaken". */
export default function TextLink({ label, accessibilityLabel = label, expanded, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      onPress={onPress}
      hitSlop={{ top: SLOP, bottom: SLOP, left: space[3], right: space[3] }}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const TARGET = Platform.OS === 'ios' ? touch.ios : touch.android;
const SLOP = (TARGET - typography.labelLg.lineHeight) / 2;

const styles = StyleSheet.create({
  label: { ...typography.labelLg, color: colors.textPrimary },
  pressed: { opacity: 0.6 },
});
