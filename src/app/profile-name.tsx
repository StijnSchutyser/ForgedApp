import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { useAuth } from '../auth/AuthProvider';
import PrimaryButton from '../components/PrimaryButton';
import TextField, { FieldMessage } from '../components/TextField';
import { updateProfile } from '../profile/profileApi';
import { useProfile } from '../profile/ProfileProvider';
import { colors, layout, space } from '../design-system/theme';
import { errorText } from '../lib/errors';

/** First and last name, opened from Profiel. */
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
      setError(errorText(e, 'Opslaan mislukt.'));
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
        <TextField
          label="Voornaam"
          value={firstName}
          onChangeText={setFirstName}
          autoComplete="given-name"
          textContentType="givenName"
          autoCapitalize="words"
          maxLength={50}
          autoFocus
          returnKeyType="next"
        />
        <TextField
          label="Achternaam"
          value={lastName}
          onChangeText={setLastName}
          autoComplete="family-name"
          textContentType="familyName"
          autoCapitalize="words"
          maxLength={50}
          returnKeyType="done"
          onSubmitEditing={save}
        />
        {error && <FieldMessage text={error} />}
      </View>
      <View style={styles.footer}>
        <PrimaryButton label="Opslaan" onPress={save} loading={saving} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.surfaceCanvas },
  container: { flex: 1, padding: layout.screenMargin, gap: space[4] },
  footer: { padding: layout.screenMargin, paddingBottom: space[8] },
});
