import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, space, typography } from '../design-system/theme';

type Props = {
  /** How it goes, e.g. "Na elkaar, daarna 60 s rust". */
  detail?: string;
  onUnlink: () => void;
  children: ReactNode;
};

/** Exercises that belong together as a superset: a title and an amber line along all of them. */
export default function BlockFrame({ detail, onUnlink, children }: Props) {
  return (
    <View style={styles.frame}>
      <View style={styles.head}>
        <View style={styles.titles}>
          <Text style={styles.title} accessibilityRole="header">
            Superset
          </Text>
          {detail && <Text style={styles.detail}>{detail}</Text>}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Superset losmaken" onPress={onUnlink} hitSlop={space[3]}>
          <Text style={styles.unlink}>Losmaken</Text>
        </Pressable>
      </View>
      {children}
    </View>
  );
}

const LINE = 2;

const styles = StyleSheet.create({
  frame: { marginVertical: space[3], borderLeftWidth: LINE, borderLeftColor: colors.brandPrimary },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[4], paddingBottom: space[2] },
  titles: { flex: 1, gap: space[1] },
  title: { ...typography.eyebrow, color: colors.brandPrimary },
  detail: { ...typography.caption, color: colors.textMuted },
  unlink: { ...typography.labelLg, color: colors.textPrimary },
});
