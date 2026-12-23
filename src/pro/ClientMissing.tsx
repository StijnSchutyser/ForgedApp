import { CloudOff, UserX } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import EmptyState from '../components/EmptyState';
import { colors } from '../design-system/theme';

type Props = { loading: boolean; failed: boolean; onRetry: () => void };

/** In place of a client: still loading, couldn't load, or not linked (any more). */
export default function ClientMissing({ loading, failed, onRetry }: Props) {
  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.textPrimary} />
      </View>
    );
  }
  return failed ? (
    <EmptyState
      icon={CloudOff}
      title="Je klant kon niet geladen worden"
      body="Controleer je internetverbinding en probeer het opnieuw."
      action={{ label: 'Opnieuw proberen', onPress: onRetry }}
    />
  ) : (
    <EmptyState
      icon={UserX}
      title="Niet meer gekoppeld"
      body="Deze klant is niet met je gekoppeld. Scan een nieuwe QR-code om opnieuw te koppelen."
    />
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCanvas },
});
