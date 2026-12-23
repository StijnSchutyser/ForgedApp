import { Plus, Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import Chip, { ChipGroup } from '../components/Chip';
import TextField from '../components/TextField';
import { colors, space, typography } from '../design-system/theme';
import { findTag, STANDARD_TAGS, TAG_MAX } from './tags';

type Props = {
  value: string[];
  onChange: (tags: string[]) => void;
  /** Tags that fit the plan; shown first. The user decides, nothing is added by itself. */
  suggested: string[];
  /** Own tags the user made before, in other plans. */
  ownTags: string[];
};

/** Pick tags for a plan: suggested ones first, then the rest, and an own tag. */
export default function TagPicker({ value, onChange, suggested, ownTags }: Props) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  // Own tags made here stay visible after switching them off, until the screen closes.
  const [added, setAdded] = useState<string[]>([]);

  const all = [...new Set([...STANDARD_TAGS, ...ownTags, ...value, ...added])];
  const rest = all.filter((tag) => !suggested.includes(tag));

  function toggle(tag: string) {
    onChange(value.includes(tag) ? value.filter((t) => t !== tag) : [...value, tag]);
  }

  function addOwn() {
    const text = draft.trim().replace(/\s+/g, ' ');
    if (text) {
      const existing = findTag(all, text);
      const tag = existing ?? text;
      if (!existing) setAdded([...added, tag]);
      if (!value.includes(tag)) onChange([...value, tag]);
    }
    setDraft('');
    setAdding(false);
  }

  const chip = (tag: string, suggestion: boolean) => (
    <Chip
      key={tag}
      label={tag}
      icon={suggestion ? Sparkles : undefined}
      selected={value.includes(tag)}
      onPress={() => toggle(tag)}
    />
  );

  return (
    <View style={styles.container}>
      {suggested.length > 0 && (
        <View style={styles.group}>
          <Text style={styles.caption}>Voorgesteld voor dit schema</Text>
          <ChipGroup>{suggested.map((tag) => chip(tag, true))}</ChipGroup>
        </View>
      )}
      <View style={styles.group}>
        {suggested.length > 0 && <Text style={styles.caption}>Andere tags</Text>}
        <ChipGroup>
          {rest.map((tag) => chip(tag, false))}
          {!adding && <Chip label="Eigen tag" icon={Plus} onPress={() => setAdding(true)} />}
        </ChipGroup>
      </View>
      {adding && (
        <TextField
          label="Eigen tag"
          value={draft}
          onChangeText={setDraft}
          maxLength={TAG_MAX}
          autoFocus
          autoCapitalize="sentences"
          returnKeyType="done"
          onSubmitEditing={addOwn}
          // Also when the keyboard is swiped away, so a typed tag never gets lost.
          onBlur={addOwn}
          trailing={
            <Pressable accessibilityRole="button" onPress={addOwn} hitSlop={space[3]}>
              <Text style={styles.add}>{draft.trim() ? 'Toevoegen' : 'Annuleren'}</Text>
            </Pressable>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space[4] },
  group: { gap: space[2] },
  caption: { ...typography.eyebrow, color: colors.textMuted },
  add: { ...typography.labelLg, color: colors.brandPrimary },
});
