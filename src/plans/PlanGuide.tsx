import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import TextLink from '../components/TextLink';
import { colors, space, surfaces, typography } from '../design-system/theme';
import type { Plan } from './types';

/** Kept per account: the help is no longer needed, or was turned down. */
const doneKey = (userId: string) => `forged.planGuideDone.${userId}`;

/**
 * Whether to offer help with a new plan: only to someone who never made one. Plans from a trainer
 * don't count. finish() makes sure the offer doesn't come back.
 */
export function useFirstPlan(userId: string | null, plans: Plan[] | null) {
  const [done, setDone] = useState(() => !userId || localStorage.getItem(doneKey(userId)) === 'yes');

  function finish() {
    if (userId) localStorage.setItem(doneKey(userId), 'yes');
    setDone(true);
  }

  return { isFirst: !done && !!plans && plans.every((plan) => plan.trainer_id), finish };
}

/** In order. Each one is shown next to the part of the editor it is about. */
const STEPS = ['name', 'exercises', 'targets', 'save'] as const;
export type GuideStep = (typeof STEPS)[number];

const TEXT: Record<GuideStep, { title: string; body: string }> = {
  name: {
    title: 'Geef je schema een naam',
    body: 'Kies iets wat je meteen herkent, zoals Push of Full body A. Een beschrijving hoeft niet.',
  },
  exercises: {
    title: 'Kies je oefeningen',
    body: 'Tik op de plus bij Krachttraining. Vink in de bibliotheek aan wat je wil doen en tik op Klaar.',
  },
  targets: {
    title: 'Kijk de sets en reps na',
    body: 'Er staat al een voorstel klaar. Pas het aan zoals jij wil trainen. Bij Opties kies je bijvoorbeeld hoelang je rust.',
  },
  save: {
    title: 'Sla je schema op',
    body: 'Daarna start je het vanaf Home of Schema’s. Je kan het later altijd nog aanpassen.',
  },
};

/**
 * The step that comes next, from what is already filled in: whoever goes ahead of the guide isn't sent
 * back. `passed` holds the steps that only the user can finish.
 */
export function guideStep(passed: GuideStep[], hasExercises: boolean): GuideStep {
  if (!passed.includes('name')) return 'name';
  if (!hasExercises) return 'exercises';
  return passed.includes('targets') ? 'save' : 'targets';
}

/** The question at the top of the editor whether the user wants help. */
export function GuideOffer({ onStart, onDecline }: { onStart: () => void; onDecline: () => void }) {
  return (
    <View style={styles.card}>
      <View style={styles.text}>
        <Text style={styles.title} accessibilityRole="header">
          Je eerste schema
        </Text>
        <Text style={styles.body}>Wil je hulp? We tonen je in vier korte stappen hoe het werkt, terwijl je je schema maakt.</Text>
      </View>
      <View style={styles.buttons}>
        <View style={styles.button}>
          <PrimaryButton label="Ik doe het zelf" variant="plain" onPress={onDecline} />
        </View>
        <View style={styles.button}>
          <PrimaryButton label="Help me" variant="secondary" onPress={onStart} />
        </View>
      </View>
    </View>
  );
}

type Props = {
  step: GuideStep;
  /** What finishes this step; left out when that is a button of the editor itself. */
  action?: { label: string; onPress: () => void; disabled?: boolean };
  onStop: () => void;
};

/** One step of the guide. */
export default function PlanGuide({ step, action, onStop }: Props) {
  const { title, body } = TEXT[step];
  const count = `Stap ${STEPS.indexOf(step) + 1} van ${STEPS.length}`;

  useEffect(() => {
    // Android reads the card itself (live region).
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(`${count}. ${title}. ${body}`);
  }, [count, title, body]);

  return (
    <View style={styles.card} accessibilityLiveRegion="polite">
      <View style={styles.text}>
        <View style={styles.top}>
          <Text style={styles.count}>{count}</Text>
          <TextLink label="Stoppen" accessibilityLabel="Stoppen met de uitleg" onPress={onStop} />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.body}>{body}</Text>
      </View>
      {action && <PrimaryButton variant="secondary" {...action} />}
    </View>
  );
}

const styles = StyleSheet.create({
  // Lighter than the cards of the editor, so it reads as help and not as one more thing to fill in.
  card: { ...surfaces.card, gap: space[4], padding: space[4], backgroundColor: colors.surfaceRaised },
  text: { gap: space[1] },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3] },
  count: { ...typography.label, fontVariant: ['tabular-nums'], color: colors.brandPrimary },
  title: { ...typography.headline, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
  buttons: { flexDirection: 'row', gap: space[3] },
  button: { flex: 1 },
});
