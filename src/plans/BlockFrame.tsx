import { Plus } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Chip, { ChipGroup } from '../components/Chip';
import TextLink from '../components/TextLink';
import { colors, space, typography } from '../design-system/theme';
import { blockName } from './blocks';
import type { Partner } from './ExerciseOptions';
import { DragHandle, SORT_ROW, type Sorting } from './SortableList';

type Props = {
  /** The number of exercises; three or more make it a circuit. */
  size: number;
  /** How it goes, e.g. "Na elkaar, daarna 60 s rust". */
  detail?: string;
  onUnlink: () => void;
  /** The exercises that can still join. */
  partners: Partner[];
  /** To drag the whole block, with the names of its exercises to show meanwhile. */
  sorting?: Sorting;
  names?: string;
  children: ReactNode;
};

/** Exercises that belong together as a superset or circuit: a title and an amber line along all of them. */
export default function BlockFrame({ size, detail, onUnlink, partners, sorting, names, children }: Props) {
  const name = blockName(size);
  const compact = sorting?.compact;

  return (
    <View style={[styles.frame, compact && styles.compact]}>
      <View style={[styles.head, compact && styles.compactHead]}>
        <DragHandle sorting={sorting}>
          <View style={styles.titles}>
            <Text style={styles.title} accessibilityRole="header">
              {name}
            </Text>
            {compact ? (
              <Text style={styles.names} numberOfLines={1}>
                {names}
              </Text>
            ) : (
              detail && <Text style={styles.detail}>{detail}</Text>
            )}
          </View>
        </DragHandle>
        {!compact && <TextLink label="Losmaken" accessibilityLabel={`${name} losmaken`} onPress={onUnlink} />}
      </View>
      <View style={compact && styles.hidden}>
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
    </View>
  );
}

const LINE = 2;

const styles = StyleSheet.create({
  frame: { marginVertical: space[3], borderLeftWidth: LINE, borderLeftColor: colors.brandPrimary },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[4], paddingBottom: space[2] },
  compact: { height: SORT_ROW, marginVertical: 0, justifyContent: 'center' },
  compactHead: { paddingBottom: 0 },
  hidden: { display: 'none' },
  titles: { gap: space[1] },
  names: { ...typography.body, color: colors.textPrimary },
  title: { ...typography.eyebrow, color: colors.brandPrimary },
  detail: { ...typography.caption, color: colors.textMuted },
  join: { gap: space[2], paddingHorizontal: space[4], paddingVertical: space[2] },
  joinTitle: { ...typography.label, color: colors.textSecondary },
});
