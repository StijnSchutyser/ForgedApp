import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { useAuth } from '../auth/AuthProvider';
import PrimaryButton from '../components/PrimaryButton';
import TextField, { FieldMessage } from '../components/TextField';
import { colors, layout, space } from '../design-system/theme';
import { saveBusinessName } from '../pro/proApi';
import { usePro } from '../pro/ProProvider';
import { BUSINESS_NAME_MAX } from '../pro/types';

/** The name clients see instead of the trainer's own name. */
export default function BusinessNameScreen() {
  const { session } = useAuth();
  const { account, refresh } = usePro();
  const [name, setName] = useState(account?.business_name ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!session) return;
    setSaving(true);
    setError(null);
    try {
      await saveBusinessName(session.user.id, name.trim() || null);
      await refresh();
      router.back();
    } catch {
      setError('Opslaan is niet gelukt. Probeer het opnieuw.');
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
          label="Praktijknaam (optioneel)"
          placeholder="Bijvoorbeeld PT Studio Gent"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          maxLength={BUSINESS_NAME_MAX}
          autoFocus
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
