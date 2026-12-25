import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import { FieldMessage } from '../components/TextField';
import { colors, layout, space, typography } from '../design-system/theme';

type Props = {
  title: string;
  intro: string;
  children: ReactNode;
  action: string;
  onAction: () => void;
  onSkip: () => void;
  saving?: boolean;
  error?: string | null;
};

/** A page with questions around a workout. Everything is optional, and the whole page can be skipped. */
export default function QuestionPage({ title, intro, children, action, onAction, onSkip, saving = false, error }: Props) {
  return (
    <>
      <ScrollView
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        // What changes while saving would get lost.
        pointerEvents={saving ? 'none' : 'auto'}
      >
        <View style={styles.intro}>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          <Text style={styles.body}>{intro}</Text>
        </View>
        {children}
      </ScrollView>
      <View style={styles.footer}>
        {error && <FieldMessage text={error} />}
        <PrimaryButton label={action} onPress={onAction} loading={saving} />
        <PrimaryButton label="Vragen overslaan" variant="plain" onPress={onSkip} disabled={saving} />
      </View>
    </>
  );
}

export function Question({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <View style={styles.question}>
      <View>
        <Text style={styles.label} accessibilityRole="header">
          {label}
        </Text>
        {hint && <Text style={styles.hint}>{hint}</Text>}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: layout.screenMargin, gap: space[8] },
  intro: { gap: space[2] },
  title: { ...typography.title, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
  question: { gap: space[3] },
  label: { ...typography.headline, color: colors.textPrimary },
  hint: { ...typography.label, color: colors.textMuted },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], gap: space[1] },
});
