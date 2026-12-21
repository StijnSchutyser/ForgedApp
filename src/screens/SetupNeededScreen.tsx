import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout, space, typography } from '../design-system/theme';

// Shown during development when .env.local is still missing the Supabase values.
export default function SetupNeededScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Supabase is nog niet gekoppeld</Text>
        <Text style={styles.body}>
          Vul EXPO_PUBLIC_SUPABASE_URL en EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in het bestand
          .env.local in, en start daarna de server opnieuw met npx expo start.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  container: { flex: 1, justifyContent: 'center', padding: layout.screenMargin, gap: space[3] },
  title: { ...typography.title, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
});
