import { CalendarDays } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import { Icon } from '../design-system/Icon';
import { colors, radius, space, typography } from '../design-system/theme';

type Props = {
  onNewWorkout: () => void;
  onQuickStart: () => void;
};

/**
 * The next workout. For now only the empty state ("nothing planned"), until schedules exist.
 * Holds the screen's one amber button: Snel starten.
 */
export default function NextWorkoutCard({ onNewWorkout, onQuickStart }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.iconCircle}>
          <Icon icon={CalendarDays} color={colors.textPrimary} />
        </View>
        <View style={styles.text}>
          <Text style={styles.title} accessibilityRole="header">
            Vandaag niets gepland
          </Text>
          <Text style={styles.body}>Kies een van je schema's om nu te doen, of plan je week.</Text>
        </View>
      </View>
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
