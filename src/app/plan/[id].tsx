import { router, Stack, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { Plus, X } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HeaderIconButton from '../../components/HeaderIconButton';
import { ListRow, ListSection } from '../../components/List';
import PrimaryButton from '../../components/PrimaryButton';
import TextField, { FieldMessage } from '../../components/TextField';
import { Icon } from '../../design-system/Icon';
import { colors, icon, layout, space, typography } from '../../design-system/theme';
import { deletePlan, savePlan } from '../../plans/plansApi';
import { usePlans } from '../../plans/PlansProvider';
import TagPicker from '../../plans/TagPicker';
import { STANDARD_TAGS, suggestTags, type TaggableExercise } from '../../plans/tags';
import { DESCRIPTION_MAX, NAME_MAX, PLAN_PARTS } from '../../plans/types';

/** The exercise library doesn't exist yet. Later: the exercises the user put in this plan. */
const EXERCISES: TaggableExercise[] = [];

/** Make a plan (/plan/new) or change an existing one (/plan/<id>). */
export default function PlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { plans, refresh } = usePlans();
  // The plan as it was when the screen opened; undefined for a new one.
  const [plan] = useState(() => plans?.find((p) => p.id === id));

  const [name, setName] = useState(plan?.name ?? '');
  const [description, setDescription] = useState(plan?.description ?? '');
  const [tags, setTags] = useState<string[]>(plan?.tags ?? []);
  const [busy, setBusy] = useState<'save' | 'delete' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const changed =
    name !== (plan?.name ?? '') ||
    description !== (plan?.description ?? '') ||
    tags.join('\n') !== (plan?.tags ?? []).join('\n');

  // Also catches swiping the sheet down and Android's back button.
  const allowLeaving = usePreventRemove(changed && !done, ({ repeat }) => {
    Alert.alert('Wijzigingen weggooien?', 'Je schema is nog niet opgeslagen.', [
      { text: 'Verder bewerken', style: 'cancel' },
      {
        text: 'Weggooien',
        style: 'destructive',
        onPress: () => {
          setDone(true);
          repeat();
        },
      },
    ]);
  });

  async function run(kind: 'save' | 'delete', action: () => Promise<void>, failure: string) {
    setBusy(kind);
    setError(null);
    try {
      await action();
    } catch {
      setError(failure);
      setBusy(null);
      return;
    }
    await refresh();
    setDone(true);
    allowLeaving();
    router.back();
  }

  function save() {
    const input = { name: name.trim(), description: description.trim() || null, tags };
    run('save', () => savePlan(input, plan?.id), 'Je schema kon niet opgeslagen worden. Probeer het opnieuw.');
  }

  function confirmDelete(planId: string) {
    Alert.alert('Schema verwijderen?', `"${plan?.name}" wordt definitief verwijderd.`, [
      { text: 'Annuleren', style: 'cancel' },
      {
        text: 'Verwijderen',
        style: 'destructive',
        onPress: () =>
          run('delete', () => deletePlan(planId), 'Je schema kon niet verwijderd worden. Probeer het opnieuw.'),
      },
    ]);
  }

  const missing = id !== 'new' && !plan;
  const standard: readonly string[] = STANDARD_TAGS;
  const ownTags = (plans ?? []).flatMap((p) => p.tags).filter((tag) => !standard.includes(tag));

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: id === 'new' ? 'Nieuw schema' : 'Schema bewerken',
          headerLeft: () => <HeaderIconButton icon={X} accessibilityLabel="Sluiten" onPress={() => router.back()} />,
        }}
      />
      {missing ? (
        <Text style={styles.missing}>Dit schema bestaat niet meer.</Text>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.content}
            automaticallyAdjustKeyboardInsets
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            <View style={styles.fields}>
              <TextField
                label="Naam"
                placeholder="Bijvoorbeeld Push of Full body A"
                value={name}
                onChangeText={setName}
                maxLength={NAME_MAX}
                autoCapitalize="sentences"
                returnKeyType="done"
              />
              <TextField
                label="Beschrijving (optioneel)"
                placeholder="Waar werk je aan?"
                value={description}
                onChangeText={setDescription}
                maxLength={DESCRIPTION_MAX}
                autoCapitalize="sentences"
                multiline
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.heading} accessibilityRole="header">
                Onderdelen
              </Text>
              <ListSection footer="Vul alleen de onderdelen in die je nodig hebt.">
                {PLAN_PARTS.map((part) => (
                  <ListRow
                    key={part.key}
                    label={part.label}
                    leading={<Icon icon={part.icon} color={colors.textSecondary} />}
                    trailing={<Icon icon={Plus} size={icon.sizeInline} color={colors.brandPrimary} />}
                    accessibilityHint="Oefeningen toevoegen"
                    onPress={() =>
                      Alert.alert(
                        'Binnenkort',
                        `Oefeningen toevoegen aan ${part.label} kan zodra de bibliotheek met oefeningen klaar is.`,
                      )
                    }
                  />
                ))}
              </ListSection>
            </View>

            <View style={styles.section}>
              <Text style={styles.heading} accessibilityRole="header">
                Tags
              </Text>
              <TagPicker
                value={tags}
                onChange={setTags}
                suggested={suggestTags(name, description, EXERCISES)}
                ownTags={ownTags}
              />
            </View>

            {plan && (
              <PrimaryButton
                label="Schema verwijderen"
                variant="destructive"
                onPress={() => confirmDelete(plan.id)}
                loading={busy === 'delete'}
                disabled={busy === 'save'}
              />
            )}
          </ScrollView>

          <View style={styles.footer}>
            {error && <FieldMessage text={error} />}
            <PrimaryButton
              label="Schema opslaan"
              onPress={save}
              loading={busy === 'save'}
              disabled={!name.trim() || busy === 'delete'}
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
  fields: { gap: space[4] },
  section: { gap: space[3] },
  heading: { ...typography.headline, color: colors.textPrimary },
  missing: { ...typography.body, color: colors.textSecondary, textAlign: 'center', padding: space[8] },
  footer: { paddingHorizontal: layout.screenMargin, paddingTop: space[3], paddingBottom: space[2], gap: space[2] },
});
