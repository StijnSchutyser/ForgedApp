import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, radius, touch, typography } from '../design-system/theme';

type Props = {
  title: string;
  /** For screen readers: "Vorige week" and "Volgende week". */
  previous: string;
  next: string;
  /** −1 for the previous one, 1 for the next one. */
  onMove: (by: number) => void;
};

/** The day, week or month that is shown, between two arrows. */
export default function PeriodBar({ title, previous, next, onMove }: Props) {
  return (
    <View style={styles.bar}>
      <Arrow icon={ChevronLeft} label={previous} onPress={() => onMove(-1)} />
      <Text style={styles.title} accessibilityRole="header" accessibilityLiveRegion="polite">
        {title}
      </Text>
      <Arrow icon={ChevronRight} label={next} onPress={() => onMove(1)} />
    </View>
  );
}

function Arrow({ icon, label, onPress }: { icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
    >
      <Icon icon={icon} color={colors.textPrimary} />
    </Pressable>
  );
}

const SIZE = Platform.OS === 'ios' ? touch.ios : touch.android;

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center' },
  title: { ...typography.headline, flex: 1, textAlign: 'center', color: colors.textPrimary, fontVariant: ['tabular-nums'] },
  arrow: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  pressed: { backgroundColor: colors.surfaceRaised },
});
