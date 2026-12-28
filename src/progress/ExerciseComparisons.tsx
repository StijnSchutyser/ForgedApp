import { ArrowDown, ArrowUp, ChevronRight } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { linear } from '../design-system/gradient';
import { colors, gradients, icon, radius, space, surfaces, typography } from '../design-system/theme';
import { amountUnit } from '../exercises/amount';
import type { UnitSystem } from '../profile/types';
import { shortSetText } from '../workouts/format';
import { isBetter } from '../workouts/stats';
import type { ComparedExercise } from './compare';
import { barLengths, differenceText } from './text';

const ios = Platform.OS === 'ios';

type Props = {
  exercises: ComparedExercise[];
  units: UnitSystem;
  /** Opens the progress of one exercise. Leave out where that isn't there to open. */
  onOpen?: (exerciseId: string) => void;
};

/** The best set of every exercise as two bars: grey for then, amber for now. Each exercise has its own scale. */
export default function ExerciseComparisons({ exercises, units, onOpen }: Props) {
  return (
    <View style={styles.card}>
      {exercises.map(({ exercise_id, name, then, now }, i) => {
        const unit = amountUnit(exercise_id);
        const difference = differenceText(then, now, units, unit);
        const up = isBetter(now, then);
        const down = isBetter(then, now);
        const [thenLength, nowLength] = barLengths(then, now);
        const [thenText, nowText] = [shortSetText(then, units, unit), shortSetText(now, units, unit)];
        const spoken = `${name}: ${difference}. Toen ${thenText}, nu ${nowText}.`;
        const content = (
          <>
            <View style={styles.head}>
              <Text style={styles.name}>{name}</Text>
              <View style={styles.difference}>
                {(up || down) && (
                  <Icon icon={up ? ArrowUp : ArrowDown} size={icon.sizeSmall} color={up ? colors.brandPrimary : colors.textMuted} />
                )}
                <Text style={[styles.differenceText, up && styles.up]}>{difference}</Text>
              </View>
              {onOpen && <Icon icon={ChevronRight} size={icon.sizeSmall} color={colors.textMuted} />}
            </View>
            <View style={styles.bars}>
              <Bar label="Toen" length={thenLength} value={thenText} />
              <Bar label="Nu" length={nowLength} value={nowText} now />
            </View>
          </>
        );
        const line = i > 0 && styles.divided;
        return onOpen ? (
          <Pressable
            key={exercise_id}
            accessibilityRole="button"
            accessibilityLabel={spoken}
            accessibilityHint="Toont de voortgang met deze oefening"
            onPress={() => onOpen(exercise_id)}
            android_ripple={{ color: colors.disabledFill }}
            style={({ pressed }) => [styles.exercise, line, ios && pressed && styles.pressed]}
          >
            {content}
          </Pressable>
        ) : (
          <View key={exercise_id} style={[styles.exercise, line]} accessible accessibilityLabel={spoken}>
            {content}
          </View>
        );
      })}
    </View>
  );
}

function Bar({ label, length, value, now = false }: { label: string; length: number; value: string; now?: boolean }) {
  return (
    <View style={styles.bar}>
      <Text style={[styles.barLabel, now && styles.now]} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
      <View style={styles.track}>
        <View style={[styles.fill, now && styles.fillNow, { width: `${length * 100}%` }]} />
      </View>
      <Text style={[styles.barValue, now && styles.now]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...surfaces.card, overflow: 'hidden' },
  exercise: { padding: space[4], gap: space[2] },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderDivider },
  pressed: { backgroundColor: colors.surfaceRaised },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  name: { ...typography.headline, flex: 1, color: colors.textPrimary },
  difference: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  differenceText: { ...typography.label, fontVariant: ['tabular-nums'], color: colors.textMuted },
  up: { color: colors.brandPrimary },
  bars: { gap: space[1] },
  bar: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  barLabel: { ...typography.caption, width: space[8] + space[2], color: colors.textMuted },
  track: { flex: 1 },
  fill: {
    height: space[3],
    borderTopRightRadius: radius.xs,
    borderBottomRightRadius: radius.xs,
    backgroundColor: colors.borderControl,
  },
  fillNow: { backgroundImage: linear(gradients.progress, 90) },
  barValue: { ...typography.caption, width: space[12] * 2, textAlign: 'right', fontVariant: ['tabular-nums'], color: colors.textMuted },
  now: { color: colors.textPrimary },
});
