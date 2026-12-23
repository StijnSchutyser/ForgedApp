import { HStack, Image, ProgressView, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  activityBackgroundTint,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  monospacedDigit,
  multilineTextAlignment,
  padding,
  progressViewStyle,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity, type LiveActivityEnvironment } from 'expo-widgets';

import { colors } from '../design-system/theme';

// Only load this file through outside.ts: Expo Go doesn't have expo-widgets.

type Props = {
  /** Milliseconds. */
  from: number;
  to: number;
  text: string;
  /** Passed in, because the function below can't reach anything outside itself. */
  color: { back: string; brand: string; done: string; text: string; muted: string };
};

/** iOS counts down by itself. At the end the activity is "stale" and shows that the rest is over. */
const RestActivity = createLiveActivity('RestActivity', (props: Props, environment: LiveActivityEnvironment) => {
  'widget';
  const { color, text } = props;
  const over = !!environment.isStale;
  const range = { lower: new Date(props.from), upper: new Date(props.to) };
  const accent = over ? color.done : color.brand;

  const symbol = <Image systemName={over ? 'checkmark' : 'timer'} color={accent} size={16} />;
  // A counting text takes all the room it can get, so it needs a width.
  const time = (size: number, width: number) =>
    over ? (
      <Text modifiers={[font({ size, weight: 'medium' }), foregroundStyle(accent)]}>Klaar</Text>
    ) : (
      <Text
        timerInterval={range}
        countsDown
        modifiers={[
          font({ size, weight: 'medium' }),
          monospacedDigit(),
          foregroundStyle(accent),
          multilineTextAlignment('trailing'),
          frame({ width, alignment: 'trailing' }),
        ]}
      />
    );
  const title = (
    <Text modifiers={[font({ size: 17, weight: 'medium' }), foregroundStyle(color.text)]}>
      {over ? 'Rust voorbij' : 'Rust'}
    </Text>
  );
  const next = (
    <Text modifiers={[font({ size: 13 }), foregroundStyle(color.muted), lineLimit(1)]}>
      {text ? `Hierna: ${text}` : 'Tijd voor je volgende set'}
    </Text>
  );
  const bar = over ? null : (
    <ProgressView timerInterval={range} countsDown modifiers={[progressViewStyle('linear'), tint(accent)]} />
  );

  return {
    banner: (
      <VStack alignment="leading" spacing={8} modifiers={[padding({ all: 16 }), activityBackgroundTint(color.back)]}>
        <HStack spacing={12}>
          {symbol}
          <VStack alignment="leading" spacing={2}>
            {title}
            {next}
          </VStack>
          <Spacer />
          {time(34, 110)}
        </HStack>
      </VStack>
    ),
    compactLeading: symbol,
    compactTrailing: time(15, 44),
    minimal: symbol,
    expandedLeading: <HStack modifiers={[padding({ leading: 8, top: 8 })]}>{symbol}</HStack>,
    expandedCenter: title,
    expandedTrailing: <HStack modifiers={[padding({ trailing: 8 })]}>{time(22, 72)}</HStack>,
    expandedBottom: (
      <VStack alignment="leading" spacing={8} modifiers={[padding({ horizontal: 8, bottom: 8 })]}>
        {next}
        {bar}
      </VStack>
    ),
  };
});

export async function show(endsAt: number, total: number, text: string) {
  const props: Props = {
    from: endsAt - total,
    to: endsAt,
    text,
    color: {
      back: colors.surfaceCard,
      brand: colors.brandPrimary,
      done: colors.success,
      text: colors.textPrimary,
      muted: colors.textSecondary,
    },
  };
  const end = new Date(endsAt);
  const [running, ...others] = RestActivity.getInstances();
  await Promise.all(others.map((other) => other.end('immediate')));
  if (running) await running.update(props, end);
  // Throws when the user switched Live Activities off for Forged; then there is only the notification.
  else RestActivity.start(props, 'forged://workout/active', end);
}

export async function hide() {
  await Promise.all(RestActivity.getInstances().map((activity) => activity.end('immediate')));
}
