import { router } from 'expo-router';
import { Check, ChevronDown, Dumbbell } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HeaderIconButton from '../../components/HeaderIconButton';
import IconTile from '../../components/IconTile';
import PrimaryButton from '../../components/PrimaryButton';
import { Icon } from '../../design-system/Icon';
import { colors, layout, radius, space, surfaces, typography } from '../../design-system/theme';
import { clockText, REST_STEP, secondsToReady, setNumberText } from '../../rest/rest';
import RestRing from '../../rest/RestRing';
import { useRest, useSecondsLeft } from '../../rest/useRest';
import { useDraft } from '../../workouts/DraftProvider';
import type { Rest } from '../../workouts/types';

/** The rest timer, big. It closes by itself when the rest is over; the arrow makes it small. */
export default function RestScreen() {
  const { rest } = useRest();
  const { setDraft } = useDraft();
  const resting = !!rest;

  useEffect(() => {
    if (!resting && router.canGoBack()) router.back();
  }, [resting]);

  // Opened big, so the next ones open big too. Closing it before the end, with the arrow, a swipe
  // or Android's back button, keeps the next ones small.
  useEffect(() => {
    setDraft((now) => now && { ...now, restSmall: false });
    return () => setDraft((now) => (now?.rest && now.rest.endsAt > Date.now() ? { ...now, restSmall: true } : now));
    // Only when the screen opens and closes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.top}>
        <HeaderIconButton icon={ChevronDown} accessibilityLabel="Timer klein maken" onPress={() => router.back()} />
      </View>
      {rest && <Timer rest={rest} />}
    </SafeAreaView>
  );
}

function Timer({ rest }: { rest: Rest }) {
  const { next, numbers, add, skip } = useRest();
  const seconds = useSecondsLeft(rest);
  const { width, height } = useWindowDimensions();
  const size = Math.min(width - layout.screenMargin * 4, height * 0.4, RING_MAX);
  const done = seconds === 0;
  const wait = secondsToReady(rest, seconds);
  const ready = wait === 0;

  return (
    <View style={styles.content}>
      <Text style={styles.title} accessibilityRole="header">
        Rust
      </Text>

      <RestRing rest={rest} seconds={seconds} size={size} ticks>
        {done ? (
          <View style={styles.done}>
            <Icon icon={Check} color={colors.success} />
            <Text style={styles.doneText}>Tijd voor je volgende set</Text>
          </View>
        ) : (
          <View accessible accessibilityRole="timer" accessibilityLabel={`Nog ${wait ? 'hoogstens ' : ''}${seconds} seconden rust${ready ? '. Je mag al verder' : ''}`}>
            <Text style={styles.time}>{clockText(seconds)}</Text>
            <Text style={[styles.caption, ready && styles.ready]}>
              {ready ? 'Je mag al verder' : wait ? `Nog minstens ${clockText(wait)}` : 'tot je volgende set'}
            </Text>
          </View>
        )}
      </RestRing>

      <View style={styles.steps}>
        <StepButton seconds={-REST_STEP} onPress={add} disabled={done} />
        <StepButton seconds={REST_STEP} onPress={add} />
      </View>

      {next && (
        <View style={styles.next}>
          <Text style={styles.eyebrow}>Hierna</Text>
          <View style={styles.nextRow}>
            <IconTile icon={Dumbbell} />
            <View style={styles.nextTexts}>
              <Text style={styles.nextName}>{next.name}</Text>
              <Text style={styles.nextSet}>{setNumberText(next)}</Text>
            </View>
            {!!numbers && <Text style={styles.numbers}>{numbers}</Text>}
          </View>
        </View>
      )}

      <View style={styles.skip}>
        <PrimaryButton label={done || ready ? 'Verder' : 'Rust overslaan'} variant="plain" onPress={skip} />
      </View>
    </View>
  );
}

type StepProps = { seconds: number; onPress: (seconds: number) => void; disabled?: boolean };

function StepButton({ seconds, onPress, disabled = false }: StepProps) {
  const amount = Math.abs(seconds);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${amount} seconden ${seconds < 0 ? 'korter' : 'langer'} rusten`}
      accessibilityState={{ disabled }}
      onPress={() => onPress(seconds)}
      disabled={disabled}
      android_ripple={{ color: colors.disabledFill }}
      style={({ pressed }) => [styles.step, pressed && styles.stepPressed]}
    >
      <Text style={[styles.stepText, disabled && styles.stepDisabled]}>
        {seconds < 0 ? '−' : '+'}
        {amount} s
      </Text>
    </Pressable>
  );
}

const RING_MAX = 300;
const STEP = 72;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  top: { flexDirection: 'row', paddingHorizontal: layout.screenMargin, paddingVertical: space[3] },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingHorizontal: layout.screenMargin,
    paddingBottom: space[4],
  },
  title: { ...typography.title, color: colors.textPrimary },
  time: { ...typography.metric, color: colors.textPrimary, textAlign: 'center' },
  caption: { ...typography.label, color: colors.textSecondary, textAlign: 'center' },
  ready: { color: colors.success },
  done: { alignItems: 'center', gap: space[2], paddingHorizontal: space[12] },
  doneText: { ...typography.title, color: colors.success, textAlign: 'center' },
  steps: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space[4] },
  step: {
    width: STEP,
    height: STEP,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  stepPressed: { backgroundColor: colors.borderDivider },
  stepText: { ...typography.labelLg, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  stepDisabled: { color: colors.disabledContent },
  next: { ...surfaces.card, alignSelf: 'stretch', padding: space[4], gap: space[3] },
  eyebrow: { ...typography.eyebrow, color: colors.textMuted },
  nextRow: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  nextTexts: { flex: 1 },
  nextName: { ...typography.headline, color: colors.textPrimary },
  nextSet: { ...typography.label, color: colors.textSecondary },
  numbers: { ...typography.title, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  skip: { alignSelf: 'stretch' },
});
