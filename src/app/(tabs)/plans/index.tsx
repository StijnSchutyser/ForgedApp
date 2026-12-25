import { router, useFocusEffect } from 'expo-router';
import { ClipboardList, CloudOff, Plus } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import EmptyState from '../../../components/EmptyState';
import GlassIconButton from '../../../components/GlassIconButton';
import ScreenScroll from '../../../components/ScreenScroll';
import { colors, space, typography } from '../../../design-system/theme';
import PlanCard from '../../../plans/PlanCard';
import { usePlans } from '../../../plans/PlansProvider';
import { useRunningPlanId, useStartWorkout } from '../../../workouts/useStartWorkout';

const newPlan = () => router.push('/plan/new');

/** Schema's tab: the user's own plans, or an invitation to make the first one. */
export default function PlansScreen() {
  const { plans, failed, refresh } = usePlans();
  const startWorkout = useStartWorkout();
  const running = useRunningPlanId();
  const [refreshing, setRefreshing] = useState(false);

  // A trainer can send or change a plan while the app is open, so load again on every visit.
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  if (!plans) {
    return failed ? (
      <EmptyState
        safeTop
        icon={CloudOff}
        title="Je schema's konden niet geladen worden"
        body="Controleer je internetverbinding en probeer het opnieuw."
        action={{ label: 'Opnieuw proberen', onPress: refresh }}
      />
    ) : (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.textPrimary} />
      </View>
    );
  }

  if (plans.length === 0) {
    return (
      <EmptyState
        safeTop
        icon={ClipboardList}
        title="Nog geen schema's"
        body="Maak je eigen schema, bijvoorbeeld Push, Legs of Full body A."
        action={{ label: 'Schema maken', onPress: newPlan }}
      />
    );
  }

  async function pullToRefresh() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  return (
    <ScreenScroll gap={space[3]} onRefresh={pullToRefresh} refreshing={refreshing}>
      <View style={styles.top}>
        <Text style={styles.count}>{plans.length === 1 ? '1 schema' : `${plans.length} schema's`}</Text>
        <GlassIconButton icon={Plus} accessibilityLabel="Nieuw schema" onPress={newPlan} />
      </View>
      {plans.map((plan) => (
        <PlanCard
          key={plan.id}
          plan={plan}
          running={plan.id === running}
          onPress={() => router.push({ pathname: '/plan/[id]', params: { id: plan.id } })}
          onStart={() => startWorkout(plan)}
        />
      ))}
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCanvas },
  top: { flexDirection: 'row', marginBottom: space[2], alignItems: 'center', justifyContent: 'space-between' },
  count: { ...typography.display, color: colors.textPrimary },
});
