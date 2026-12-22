import { CalendarDays, Dumbbell, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import { Icon } from '../design-system/Icon';
import { colors, radius, space, typography } from '../design-system/theme';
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
 */
export default function NextWorkoutCard({ onNewWorkout, onQuickStart, active, onContinue }: Props) {
  if (active) {
    return (
      <View style={styles.card}>
        <Heading
          icon={Dumbbell}
          title={`${active.name} is bezig`}
          body={`Gestart om ${timeText(new Date(active.startedAt))} · ${setsText(countSets(active).done)} klaar`}
        />
        <PrimaryButton label="Verder gaan" onPress={onContinue} />
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Heading
        icon={CalendarDays}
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
    </View>
  );
}

function Heading({ icon, title, body }: { icon: LucideIcon; title: string; body: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.iconCircle}>
        <Icon icon={icon} color={colors.textPrimary} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.body}>{body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.md, backgroundColor: colors.surfaceCard, padding: space[4], gap: space[4] },
  row: { flexDirection: 'row', gap: space[3], alignItems: 'flex-start' },
  iconCircle: {
    width: space[12],
    height: space[12],
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: space[1] },
  title: { ...typography.headline, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
  buttons: { flexDirection: 'row', gap: space[3] },
  button: { flex: 1 },
});
