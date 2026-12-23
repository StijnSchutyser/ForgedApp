import { Button, HStack, Image, ProgressView, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  activityBackgroundTint,
  buttonStyle,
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
import { addUserInteractionListener, createLiveActivity, type LiveActivityEnvironment } from 'expo-widgets';

import { colors } from '../design-system/theme';
import { ADD, CLOSE } from './buttons';
import { REST_STEP } from './rest';

// Only load this file through outside.ts: Expo Go doesn't have expo-widgets.

type Props = {
  /** Milliseconds. */
  from: number;
  to: number;
  text: string;
  /** This and what follows is passed in, because the function below can't reach anything outside itself. */
  add: { target: string; label: string };
  close: { target: string };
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
      {!text ? 'Tijd om aan de slag te gaan' : over ? `Aan de slag: ${text}` : `Hierna: ${text}`}
    </Text>
  );
  const bar = over ? null : (
    <ProgressView timerInterval={range} countsDown modifiers={[progressViewStyle('linear'), tint(accent)]} />
  );

  // Always there, so there is something to do at 0:00 as well when iOS is late with "stale".
  const buttons = (
    <HStack spacing={8}>
      <Button target={props.add.target} label={props.add.label} modifiers={[buttonStyle('bordered'), tint(accent)]} />
      <Button
        target={props.close.target}
        label={over ? 'Sluiten' : 'Overslaan'}
        modifiers={[buttonStyle('bordered'), tint(color.text)]}
      />
    </HStack>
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
        {buttons}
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
        {buttons}
      </VStack>
    ),
  };
});

export async function show(endsAt: number, total: number, text: string) {
  const props: Props = {
    from: endsAt - total,
    to: endsAt,
    text,
    add: { target: ADD, label: `+${REST_STEP} s` },
    close: { target: CLOSE },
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

/** Tells which button was tapped. iOS wakes the app for it, without opening it. */
export function onButton(listener: (target: string) => void) {
  return addUserInteractionListener(({ target }) => listener(target));
}
