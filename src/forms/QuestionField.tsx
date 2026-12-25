import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import SegmentedControl from '../components/SegmentedControl';
import TextField from '../components/TextField';
import { colors, radius, space, surfaces, touch, typography } from '../design-system/theme';
import type { Answer, Question } from './questions';

const SHORT_MAX = 200;
const LONG_MAX = 2000;

type Props = {
  question: Question;
  /** Before the question, when it is one of a numbered list. */
  number?: number;
  value: Answer | undefined;
  onChange: (value: Answer) => void;
};

/** One question of a form in its own card, with the control that fits it. */
export default function QuestionField({ question, number, value, onChange }: Props) {
  const { text, kind, placeholder, ends } = question;
  return (
    <View style={styles.card}>
      <View style={styles.question}>
        {number !== undefined && <Text style={styles.number}>{number}</Text>}
        <Text style={styles.text}>{text}</Text>
      </View>
      {kind === 'yesno' && (
        <SegmentedControl<'yes' | 'no' | ''>
          options={[
            { value: 'yes', label: 'Ja' },
            { value: 'no', label: 'Nee' },
          ]}
          value={value === undefined ? '' : value ? 'yes' : 'no'}
          onChange={(choice) => onChange(choice === 'yes')}
          accent
        />
      )}
      {kind === 'scale' && <Scale label={text} value={value} onChange={onChange} ends={ends} />}
      {(kind === 'short' || kind === 'long') && (
        <TextField
          label={text}
          hideLabel
          value={typeof value === 'string' ? value : ''}
          onChangeText={onChange}
          placeholder={placeholder}
          multiline={kind === 'long'}
          numberOfLines={kind === 'long' ? 3 : undefined}
          maxLength={kind === 'long' ? LONG_MAX : SHORT_MAX}
          autoCapitalize="sentences"
          returnKeyType={kind === 'long' ? undefined : 'done'}
        />
      )}
    </View>
  );
}

type ScaleProps = Pick<Props, 'value' | 'onChange'> & { label: string; ends?: [string, string] };

/** 0 to 10 in two rows, so every number is large enough to tap. */
function Scale({ label, value, onChange, ends }: ScaleProps) {
  return (
    <View style={styles.scale}>
      {[[0, 1, 2, 3, 4, 5], [6, 7, 8, 9, 10]].map((row) => (
        <View key={row[0]} style={styles.scaleRow}>
          {row.map((n) => {
            const selected = value === n;
            return (
              <Pressable
                key={n}
                accessibilityRole="radio"
                accessibilityLabel={`${label}: ${n}`}
                accessibilityState={{ checked: selected }}
                onPress={() => {
                  if (Platform.OS === 'ios') Haptics.selectionAsync();
                  onChange(n);
                }}
                style={[styles.step, selected && styles.stepSelected]}
              >
                <Text style={[styles.stepText, selected && styles.stepTextSelected]}>{n}</Text>
              </Pressable>
            );
          })}
          {/* Keeps the numbers of both rows below each other. */}
          {row.length < 6 && <View style={styles.filler} />}
        </View>
      ))}
      {ends && (
        <Text style={styles.ends}>
          0 = {ends[0].toLowerCase()}, 10 = {ends[1].toLowerCase()}
        </Text>
      )}
    </View>
  );
}

const STEP = Platform.OS === 'ios' ? touch.ios : touch.android;

const styles = StyleSheet.create({
  card: { ...surfaces.card, padding: space[4], gap: space[3] },
  question: { flexDirection: 'row', gap: space[3] },
  number: { ...typography.headline, color: colors.textMuted, fontVariant: ['tabular-nums'] },
  text: { ...typography.headline, fontFamily: typography.body.fontFamily, flex: 1, color: colors.textPrimary },
  scale: { gap: space[2] },
  scaleRow: { flexDirection: 'row', gap: space[2] },
  step: {
    flex: 1,
    height: STEP,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
  },
  filler: { flex: 1 },
  stepSelected: { backgroundColor: colors.brandPrimary },
  stepText: { ...typography.headline, color: colors.textSecondary, fontVariant: ['tabular-nums'] },
  stepTextSelected: { color: colors.onBrand },
  ends: { ...typography.caption, color: colors.textMuted },
});
