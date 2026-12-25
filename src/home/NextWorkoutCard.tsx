import { Dumbbell } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import FloatingPanel from '../components/FloatingPanel';
import IconTile from '../components/IconTile';
import PrimaryButton, { LARGE_HEIGHT } from '../components/PrimaryButton';
import { colors, space, typography } from '../design-system/theme';
import { exercisesText, plannedSets, type Plan } from '../plans/types';
import { countSets } from '../workouts/draft';
import { setsText, sinceText, timeText } from '../workouts/format';
import type { Draft } from '../workouts/types';

type Props = {
  /** The workout that is going on, if any. */
  active: Draft | null;
  onContinue: () => void;
  /** The plan whose turn it is, and when it was last done. null = no plans yet. undefined = still loading. */
  next: { plan: Plan; last: Date | null } | null | undefined;
  onStart: (plan?: Plan) => void;
  onChoosePlan: () => void;
  onNewPlan: () => void;
  now: Date;
};

/**
 * The workout that is going on, or the one that comes next. Holds the screen's one amber button.
 * It sits on the glow of the Home screen.
 */
export default function NextWorkoutCard({ active, onContinue, next, onStart, onChoosePlan, onNewPlan, now }: Props) {
  // Nothing is going on yet during the check-in.
  if (active && active.phase !== 'checkIn') {
    const review = active.phase === 'review';
    return (
      <FloatingPanel>
        <Heading
          eyebrow={review ? 'Bijna bewaard' : 'Nu bezig'}
          title={active.name}
          body={
            review
              ? 'Vertel nog hoe het ging, of sla de vragen over.'
              : `Gestart om ${timeText(new Date(active.startedAt))} · ${setsText(countSets(active).done)} klaar`
          }
        />
        <PrimaryButton label="Verder gaan" onPress={onContinue} />
      </FloatingPanel>
    );
  }

  if (next === undefined) {
    return (
      <FloatingPanel>
        <View style={styles.loading}>
          <ActivityIndicator color={colors.textPrimary} />
        </View>
      </FloatingPanel>
    );
  }

  if (!next) {
    return (
      <FloatingPanel>
        <Heading
          eyebrow="Je eerste workout"
          title="Klaar om te starten?"
          body="Maak een schema met je oefeningen, of begin gewoon en voeg ze onderweg toe."
        />
        <View>
          <PrimaryButton label="Schema maken" onPress={onNewPlan} />
          <View style={styles.links}>
            <Link label="Lege workout" onPress={() => onStart()} />
          </View>
        </View>
      </FloatingPanel>
    );
  }

  const { plan, last } = next;
  const sets = plannedSets(plan);
  return (
    <FloatingPanel>
      <Heading
        eyebrow="Volgende workout"
        title={plan.name}
        body={[exercisesText(plan), sets > 0 && setsText(sets)].filter(Boolean).join(' · ')}
        note={last ? `Laatst gedaan ${sinceText(last, now)}` : 'Nog niet gedaan'}
      />
      <View>
        <PrimaryButton label={`Start ${plan.name}`} onPress={() => onStart(plan)} />
        <View style={styles.links}>
          <Link label="Ander schema" onPress={onChoosePlan} />
          <View style={styles.divider} />
          <Link label="Lege workout" onPress={() => onStart()} />
        </View>
      </View>
    </FloatingPanel>
  );
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <View style={styles.link}>
      <PrimaryButton label={label} variant="plain" onPress={onPress} />
    </View>
  );
}

function Heading({ eyebrow, title, body, note }: { eyebrow: string; title: string; body: string; note?: string }) {
  return (
    <View style={styles.heading}>
      <View style={styles.texts}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.title} accessibilityRole="header" numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.body}>{body}</Text>
        {note && <Text style={styles.note}>{note}</Text>}
      </View>
      <IconTile icon={Dumbbell} size={56} tone="ember" />
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'flex-start', gap: space[3] },
  texts: { flex: 1, gap: space[1] },
  eyebrow: { ...typography.eyebrow, color: colors.textSecondary },
  title: { ...typography.display, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
  note: { ...typography.label, color: colors.textMuted },
  // The links have their own room to tap, so they don't need the gap or all of the padding below them.
  links: { flexDirection: 'row', alignItems: 'center', marginBottom: -space[2], marginTop: space[1] },
  link: { flex: 1 },
  divider: { width: StyleSheet.hairlineWidth, height: space[4], backgroundColor: colors.borderControl },
  loading: { height: LARGE_HEIGHT * 3, alignItems: 'center', justifyContent: 'center' },
});
