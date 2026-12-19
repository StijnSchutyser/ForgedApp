import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAuth } from '../../auth/AuthProvider';
import PrimaryButton from '../../components/PrimaryButton';
import { updateProfile } from '../../profile/profileApi';
import { useProfile } from '../../profile/ProfileProvider';
import { colors, controlHeight, radius } from '../../theme';

export default function NameScreen() {
  const { session } = useAuth();
  const { profile, refresh } = useProfile();
  const [firstName, setFirstName] = useState(profile?.first_name ?? '');
  const [lastName, setLastName] = useState(profile?.last_name ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!session) return;
    setSaving(true);
    setError(null);
    try {
      await updateProfile(session.user.id, {
        first_name: firstName.trim() || null,
        last_name: lastName.trim() || null,
      });
      await refresh();
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Opslaan mislukt.');
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}
    >
      <View style={styles.container}>
        <Text style={styles.label}>Voornaam</Text>
        <TextInput
          style={styles.input}
          value={firstName}
          onChangeText={setFirstName}
          placeholder="Voornaam"
          placeholderTextColor={colors.textMuted}
          autoComplete="given-name"
          textContentType="givenName"
          maxLength={50}
          autoFocus
          returnKeyType="next"
        />
        <Text style={styles.label}>Achternaam</Text>
        <TextInput
          style={styles.input}
          value={lastName}
          onChangeText={setLastName}
          placeholder="Achternaam"
          placeholderTextColor={colors.textMuted}
          autoComplete="family-name"
          textContentType="familyName"
          maxLength={50}
          returnKeyType="done"
          onSubmitEditing={save}
        />
        {error && <Text style={styles.error}>{error}</Text>}
      </View>
      <View style={styles.footer}>
        <PrimaryButton label="Opslaan" onPress={save} loading={saving} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: 20, gap: 8 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textMuted, marginTop: 8 },
  input: {
    height: controlHeight,
    borderRadius: radius,
    backgroundColor: colors.inputBackground,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.text,
  },
  error: { color: colors.error, fontSize: 14, marginTop: 8 },
  footer: { padding: 20, paddingBottom: 32 },
});
