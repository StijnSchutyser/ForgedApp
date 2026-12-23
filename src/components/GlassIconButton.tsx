import { GlassView, isGlassEffectAPIAvailable } from 'expo-glass-effect';
import type { LucideIcon } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, radius, touch } from '../design-system/theme';

type Props = {
  icon: LucideIcon;
  accessibilityLabel: string;
  onPress: () => void;
  /** Small red dot at the top right, e.g. for unread notifications. */
  badge?: boolean;
};

const SIZE = Platform.OS === 'ios' ? touch.ios : touch.android;
const glass = isGlassEffectAPIAvailable();

/**
 * Round glass icon button, like the settings button in the Profile top bar, for places without
 * a top bar (such as Home). iOS 26: Liquid Glass. Elsewhere: a round surface-raised button.
 */
export default function GlassIconButton({ icon, accessibilityLabel, onPress, badge = false }: Props) {
  const content = <Icon icon={icon} color={colors.textPrimary} />;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={badge ? `${accessibilityLabel}, nieuwe meldingen` : accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.wrapper, !glass && pressed && styles.pressed]}
    >
      {glass ? (
        <GlassView style={styles.circle} isInteractive>
          {content}
        </GlassView>
      ) : (
        <View style={[styles.circle, styles.fallback]}>{content}</View>
      )}
      {/* Red dot: the label above also says it, so it is never colour alone. */}
      {badge && <View style={styles.badge} />}
    </Pressable>
  );
}

/** Badge: 10pt dot with a ring in the canvas colour, so it stands free from the glass. */
const BADGE = 10;

const styles = StyleSheet.create({
  wrapper: { width: SIZE, height: SIZE },
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fallback: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.edge },
  pressed: { opacity: 0.7 },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: BADGE,
    height: BADGE,
    borderRadius: radius.pill,
    backgroundColor: colors.danger,
    borderWidth: 2,
    borderColor: colors.surfaceCanvas,
  },
});
