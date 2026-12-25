import { router } from 'expo-router';
import { ChevronUp } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '../design-system/Icon';
import { colors, icon, layout, radius, space, touch, typography } from '../design-system/theme';
import { countSets } from './draft';
import { useDraft } from './DraftProvider';

/**
 * A tab with, while a workout is going on, a slim bar above the tab bar to go back to it.
 * Home doesn't need it: there the workout is on the card at the top.
 */
export default function WithWorkoutBar({ children }: { children: ReactNode }) {
  const { draft } = useDraft();
  const { bottom } = useSafeAreaInsets();
  // Nothing is going on yet during the check-in.
  const active = draft && draft.phase !== 'checkIn' ? draft : null;
  const { done = 0, all = 0 } = active ? countSets(active) : {};
  const state = active?.phase === 'review' ? 'Bijna bewaard' : all === 0 ? 'Nu bezig' : `${done} van ${all} sets klaar`;

  return (
    <View style={styles.screen}>
      <View style={styles.screen}>{children}</View>
      {active && (
        // On iOS the tab bar lies over the screen, elsewhere the screen ends above it.
        <View style={[styles.place, Platform.OS === 'ios' && { paddingBottom: bottom + space[2] }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Workout bezig: ${active.name}, ${state}`}
            accessibilityHint="Opent je workout"
            onPress={() => router.push('/workout/active')}
            android_ripple={{ color: colors.disabledFill }}
            style={({ pressed }) => [styles.bar, Platform.OS === 'ios' && pressed && styles.pressed]}
          >
            <View style={styles.dot} />
            <Text style={styles.name} numberOfLines={1} maxFontSizeMultiplier={1.5}>
              {active.name}
            </Text>
            <Text style={styles.state} numberOfLines={1} maxFontSizeMultiplier={1.5}>
              {state}
            </Text>
            <Icon icon={ChevronUp} size={icon.sizeInline} color={colors.textMuted} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceCanvas },
  place: { paddingHorizontal: layout.screenMargin, paddingVertical: space[2] },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: Platform.OS === 'ios' ? touch.ios : touch.android,
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.edge,
    backgroundColor: colors.surfaceRaised,
    overflow: 'hidden',
  },
  pressed: { opacity: 0.7 },
  dot: { width: space[2], height: space[2], borderRadius: radius.pill, backgroundColor: colors.brandPrimary },
  name: { ...typography.labelLg, flex: 1, color: colors.textPrimary },
  state: { ...typography.label, fontVariant: ['tabular-nums'], color: colors.textSecondary },
});
