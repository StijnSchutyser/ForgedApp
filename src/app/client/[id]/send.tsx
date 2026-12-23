import { router, useLocalSearchParams } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import IconTile from '../../../components/IconTile';
import { ListRow, ListSection } from '../../../components/List';
import { colors, layout } from '../../../design-system/theme';
import { usePlans } from '../../../plans/PlansProvider';
import { exercisesText } from '../../../plans/types';

/** Send a plan to a client: a new one, or a copy of one of the trainer's own plans. */
export default function SendPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { plans, failed, refresh } = usePlans();

  const open = (from?: string) =>
    router.push({ pathname: '/client/[id]/plan/[planId]', params: { id, planId: 'new', ...(from && { from }) } });

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ListSection>
          <ListRow label="Nieuw schema maken" leading={<IconTile icon={Plus} tone="ember" />} onPress={() => open()} />
        </ListSection>

        <ListSection
          title="Vertrek van je eigen schema’s"
          footer="Je klant krijgt een kopie. Je kan ze nog aanpassen voor je ze stuurt, en je eigen schema blijft zoals het is."
        >
          {plans?.map((plan) => (
            <ListRow key={plan.id} label={plan.name} value={exercisesText(plan)} onPress={() => open(plan.id)} />
          ))}
          {plans?.length === 0 && <ListRow label="Je hebt nog geen eigen schema’s" disabled />}
          {!plans && !failed && <ListRow label="Schema’s laden…" disabled />}
          {!plans && failed && (
            <ListRow label="Je schema’s konden niet geladen worden" detail="Tik om het opnieuw te proberen" onPress={refresh} />
          )}
        </ListSection>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: layout.sectionGap },
});
