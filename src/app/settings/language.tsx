import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../../auth/AuthProvider';
import OptionCard from '../../components/OptionCard';
import { FieldMessage } from '../../components/TextField';
import { updateProfile } from '../../profile/profileApi';
import { useProfile } from '../../profile/ProfileProvider';
import { LANGUAGES, type Language } from '../../profile/types';
import { colors, layout, space, typography } from '../../design-system/theme';

export default function LanguageScreen() {
  const { session } = useAuth();
  const { profile, refresh } = useProfile();
  const [error, setError] = useState<string | null>(null);
  const current = profile?.language ?? 'nl';

  async function choose(language: Language) {
    if (!session) return;
    setError(null);
    try {
      await updateProfile(session.user.id, { language });
      await refresh();
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Opslaan mislukt.');
    }
  }

  return (
    <View style={styles.container} accessibilityRole="radiogroup">
      {LANGUAGES.map((lang) => (
        <OptionCard
          key={lang.value}
          label={lang.label}
          selected={current === lang.value}
          onPress={() => choose(lang.value)}
        />
      ))}
      <Text style={styles.note}>
        De app is voorlopig alleen in het Nederlands. Je keuze wordt al bewaard, zodat de app straks
        meteen in jouw taal opent.
      </Text>
      {error && <FieldMessage text={error} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: layout.screenMargin, gap: space[3], backgroundColor: colors.surfaceCanvas },
  note: { ...typography.caption, color: colors.textMuted, marginTop: space[2] },
});
