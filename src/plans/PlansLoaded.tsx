import { CloudOff } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import EmptyState from '../components/EmptyState';
import { colors } from '../design-system/theme';
import { usePlans } from './PlansProvider';

/** Waits for the plans: a notification or a reload can open a plan before they are there. */
export default function PlansLoaded({ children }: { children: ReactNode }) {
  const { plans, failed, refresh } = usePlans();
  if (plans) return children;
  return failed ? (
    <EmptyState
      icon={CloudOff}
      title="Je schema kon niet geladen worden"
      body="Controleer je internetverbinding en probeer het opnieuw."
      action={{ label: 'Opnieuw proberen', onPress: refresh }}
    />
  ) : (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.textPrimary} />
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCanvas },
});
