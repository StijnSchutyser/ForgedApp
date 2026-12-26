import { router } from 'expo-router';
import { Check, SkipForward, X } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, surfaces, touch, typography } from '../design-system/theme';
import type { Rest } from '../workouts/types';
import { clockText, REST_STEP, secondsToReady, setNumberText, type NextSet } from './rest';
import RestRing from './RestRing';
import { useRest, useSecondsLeft } from './useRest';

/** The rest timer made small, below the workout, so the sets stay in view. A tap opens the big one. */
export default function RestBar() {
  const { rest, next, numbers, add, skip } = useRest();
  return rest && <Bar rest={rest} next={next} numbers={numbers} add={add} skip={skip} />;
}

type Props = { rest: Rest; next: NextSet | null; numbers: string; add: (seconds: number) => void; skip: () => void };

function Bar({ rest, next, numbers, add, skip }: Props) {
  const seconds = useSecondsLeft(rest);
  const done = seconds === 0;
  const ready = !done && secondsToReady(rest, seconds) === 0;
  const after = [ready && 'Je mag al verder', next && `${numbers || setNumberText(next)} · ${next.name}`].filter(Boolean).join(' · ');

  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={done ? 'Rust voorbij' : `Nog ${seconds} seconden rust`}
        accessibilityHint="Toont de rusttimer groot"
        onPress={() => router.push('/workout/rest')}
        disabled={done}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <RestRing rest={rest} seconds={seconds} size={RING}>
          {done && <Icon icon={Check} size={icon.sizeSmall} color={colors.success} />}
        </RestRing>
        <View style={styles.texts}>
          <Text style={done ? styles.done : styles.time}>
            {done ? 'Tijd voor je volgende set' : clockText(seconds)}
          </Text>
          {!!after && (
            <Text style={styles.next} numberOfLines={1}>
              {after}
            </Text>
          )}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${REST_STEP} seconden langer rusten`}
        onPress={() => add(REST_STEP)}
        android_ripple={{ color: colors.disabledFill }}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.buttonText}>+{REST_STEP} s</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={done ? 'Timer sluiten' : ready ? 'Verder' : 'Rust overslaan'}
        onPress={skip}
        android_ripple={{ color: colors.disabledFill }}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Icon icon={done ? X : SkipForward} size={icon.sizeInline} color={colors.textPrimary} />
      </Pressable>
    </View>
  );
}

const RING = 40;
const TOUCH = Platform.OS === 'ios' ? touch.ios : touch.android;

const styles = StyleSheet.create({
  bar: { ...surfaces.card, flexDirection: 'row', alignItems: 'center', padding: space[2], paddingLeft: space[3] },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: TOUCH },
  texts: { flex: 1 },
  time: { ...typography.title, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  done: { ...typography.headline, color: colors.success },
  next: { ...typography.caption, color: colors.textSecondary },
  button: {
    minWidth: TOUCH,
    height: TOUCH,
    paddingHorizontal: space[2],
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  buttonText: { ...typography.labelLg, color: colors.textPrimary },
  pressed: { opacity: 0.6 },
});
