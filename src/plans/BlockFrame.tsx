import { Plus } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import Chip, { ChipGroup } from '../components/Chip';
import { colors, space, typography } from '../design-system/theme';
import { blockName } from './blocks';
import type { Partner } from './ExerciseOptions';

type Props = {
  /** The number of exercises; three or more make it a circuit. */
  size: number;
  /** How it goes, e.g. "Na elkaar, daarna 60 s rust". */
  detail?: string;
  onUnlink: () => void;
  /** The exercises that can still join. */
  partners: Partner[];
  children: ReactNode;
};

/** Exercises that belong together as a superset or circuit: a title and an amber line along all of them. */
export default function BlockFrame({ size, detail, onUnlink, partners, children }: Props) {
  const name = blockName(size);

  return (
    <View style={styles.frame}>
      <View style={styles.head}>
        <View style={styles.titles}>
          <Text style={styles.title} accessibilityRole="header">
            {name}
          </Text>
          {detail && <Text style={styles.detail}>{detail}</Text>}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`${name} losmaken`} onPress={onUnlink} hitSlop={space[3]}>
          <Text style={styles.unlink}>Losmaken</Text>
        </Pressable>
      </View>
      {children}
      {partners.length > 0 && (
        <View style={styles.join}>
          <Text style={styles.joinTitle}>Oefening erbij</Text>
          <ChipGroup>
            {partners.map((partner) => (
              <Chip
                key={partner.key}
                label={partner.name}
                accessibilityLabel={`${partner.name} toevoegen aan ${name.toLowerCase()}`}
                icon={Plus}
                onPress={partner.onLink}
              />
            ))}
          </ChipGroup>
        </View>
      )}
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
  join: { gap: space[2], paddingHorizontal: space[4], paddingVertical: space[2] },
  joinTitle: { ...typography.label, color: colors.textSecondary },
  unlink: { ...typography.labelLg, color: colors.textPrimary },
});
