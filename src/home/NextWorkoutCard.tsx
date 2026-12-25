import { CalendarDays, Dumbbell } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import FloatingPanel from '../components/FloatingPanel';
import PrimaryButton from '../components/PrimaryButton';
import { colors, space, typography } from '../design-system/theme';
import { countSets } from '../workouts/draft';
import { setsText, timeText } from '../workouts/format';
import type { Draft } from '../workouts/types';

type Props = {
  onNewWorkout: () => void;
  onQuickStart: () => void;
  /** The workout that is going on, if any. */
  active: Draft | null;
  onContinue: () => void;
};

/**
 * The workout that is going on, or the next one. For now there is no next one ("nothing planned"),
 * until schedules exist. Holds the screen's one amber button: Snel starten or Verder gaan.
 * It sits on the glow of the Home screen.
 */
export default function NextWorkoutCard({ onNewWorkout, onQuickStart, active, onContinue }: Props) {
  // Nothing is going on yet during the check-in.
  if (active && active.phase !== 'checkIn') {
    return (
      <FloatingPanel icon={Dumbbell}>
        <Heading
          title={active.phase === 'review' ? `${active.name} is bijna bewaard` : `${active.name} is bezig`}
          body={
            active.phase === 'review'
              ? 'Vertel nog hoe het ging, of sla de vragen over.'
              : `Gestart om ${timeText(new Date(active.startedAt))} · ${setsText(countSets(active).done)} klaar`
          }
        />
        <PrimaryButton label="Verder gaan" onPress={onContinue} />
      </FloatingPanel>
    );
  }

  return (
    <FloatingPanel icon={CalendarDays}>
      <Heading
        title="Vandaag niets gepland"
        body="Kies een van je schema's om nu te doen, of start een lege workout."
      />
      <View style={styles.buttons}>
        <View style={styles.button}>
          <PrimaryButton label="Nieuwe workout" variant="secondary" onPress={onNewWorkout} />
        </View>
        <View style={styles.button}>
          <PrimaryButton label="Snel starten" onPress={onQuickStart} />
        </View>
      </View>
    </FloatingPanel>
  );
}

function Heading({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.text}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  text: { gap: space[2] },
  title: { ...typography.title, color: colors.textPrimary, textAlign: 'center' },
  body: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: space[3] },
  button: { flex: 1 },
});
