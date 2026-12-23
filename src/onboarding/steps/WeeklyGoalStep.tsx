import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, space, touch, typography } from '../../design-system/theme';
import StepHeader from '../StepHeader';

const DAYS = [1, 2, 3, 4, 5, 6, 7];

type Props = { value: number | null; onChange: (days: number) => void };

/** How many days a week the user wants to train. Drives the week card and the reminders. */
export default function WeeklyGoalStep({ value, onChange }: Props) {
  return (
    <View style={styles.container}>
      <StepHeader
        title="Hoe vaak wil je trainen?"
        subtitle="Kies wat haalbaar is in een gewone week. We geven je een duwtje als je week krap wordt."
      />
      <View style={styles.valueRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={[styles.value, !value && styles.valueEmpty]} maxFontSizeMultiplier={1.3}>
          {value ?? '–'}
        </Text>
        <Text style={styles.unit}>{value === 1 ? 'dag per week' : 'dagen per week'}</Text>
      </View>
      <View style={styles.days} accessibilityRole="radiogroup">
        {DAYS.map((days) => {
          const selected = days === value;
          return (
            <Pressable
              key={days}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={`${days} ${days === 1 ? 'dag' : 'dagen'} per week`}
              onPress={() => {
                if (Platform.OS === 'ios') Haptics.selectionAsync();
                onChange(days);
              }}
              style={({ pressed }) => [styles.day, pressed && styles.pressed, selected && styles.selected]}
            >
              <Text style={[styles.dayText, selected && styles.dayTextSelected]} maxFontSizeMultiplier={1.3}>
                {days}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.hint}>{hintFor(value)}</Text>
    </View>
  );
}

function hintFor(days: number | null) {
  if (!days) return 'Je kan dit later altijd aanpassen in je profiel.';
  if (days <= 2) return 'Een goed begin. Elke training telt.';
  if (days <= 4) return 'Een stevig ritme, met ruimte voor rustdagen.';
  if (days <= 6) return 'Ambitieus. Wissel zware en lichte dagen af.';
  return 'Elke dag, zonder rustdag. Met een dag minder hou je wat speling.';
}

const HEIGHT = Platform.OS === 'ios' ? touch.ios : touch.android;

const styles = StyleSheet.create({
  container: { gap: space[6] },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: space[2], marginTop: space[6] },
  value: { ...typography.metric, color: colors.textPrimary },
  valueEmpty: { color: colors.disabledContent },
  unit: { ...typography.body, color: colors.textMuted },
  days: { flexDirection: 'row', gap: space[1] },
  day: {
    flex: 1,
    height: HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.edge,
    backgroundColor: colors.surfaceCard,
  },
  pressed: { backgroundColor: colors.surfaceRaised },
  selected: { backgroundColor: colors.brandPrimary },
  dayText: { ...typography.headline, fontVariant: ['tabular-nums'], color: colors.textPrimary },
  dayTextSelected: { color: colors.onBrand },
  hint: { ...typography.body, textAlign: 'center', color: colors.textSecondary },
});
