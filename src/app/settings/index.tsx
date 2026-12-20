import Constants from 'expo-constants';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { useAuth } from '../../auth/AuthProvider';
import { deleteAccount, signOut } from '../../auth/authActions';
import Avatar from '../../components/Avatar';
import { Badge, ListRow, ListSection } from '../../components/List';
import SegmentedControl from '../../components/SegmentedControl';
import { displayName, languageText } from '../../profile/format';
import { updateProfile, uploadAvatar } from '../../profile/profileApi';
import { useProfile } from '../../profile/ProfileProvider';
import type { UnitSystem } from '../../profile/types';
import { useAppLock } from '../../security/AppLockProvider';
import { colors } from '../../theme';

export default function SettingsScreen() {
  const { session } = useAuth();
  const { profile, refresh } = useProfile();
  const appLock = useAppLock();
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!profile || !session) return null;
  const userId = session.user.id;
  const email = session.user.email ?? '';
  const name = displayName(profile, email);
  const hasName = !!(profile.first_name || profile.last_name);

  async function run(action: () => Promise<void>) {
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Er ging iets mis.');
    }
  }

  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    setUploading(true);
    await run(async () => {
      await uploadAvatar(userId, asset.uri, asset.mimeType ?? 'image/jpeg');
      await refresh();
    });
    setUploading(false);
  }

  function changeUnits(unit_system: UnitSystem) {
    run(async () => {
      await updateProfile(userId, { unit_system });
      await refresh();
    });
  }

  async function toggleAppLock(value: boolean) {
    const ok = await appLock.setEnabled(value);
    if (!ok) setError('Bevestiging mislukt; app-vergrendeling staat nog uit.');
  }

  // Deleting can't be undone, so always ask first. Cancel is the default (bold) choice.
  function confirmDeleteAccount() {
    Alert.alert(
      'Account verwijderen?',
      'Je profiel, je profielfoto en al je gegevens worden definitief verwijderd. Dit kan niet ongedaan worden gemaakt.',
      [
        { text: 'Annuleren', style: 'cancel' },
        { text: 'Verwijderen', style: 'destructive', onPress: removeAccount },
      ],
      { cancelable: true },
    );
  }

  async function removeAccount() {
    setDeleting(true);
    // On success the app signs out and shows the login screen by itself.
    await run(() => deleteAccount(userId));
    setDeleting(false);
  }

  const biometry = appLock.biometryLabel;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {error && <Text style={styles.error}>{error}</Text>}

      <ListSection title="Account">
        <ListRow
          label="Profielfoto"
          leading={<Avatar uri={profile.avatar_url} name={name} size={40} />}
          trailing={uploading ? <ActivityIndicator color={colors.text} /> : undefined}
          value={profile.avatar_url ? 'Wijzigen' : 'Toevoegen'}
          onPress={uploading ? undefined : pickPhoto}
        />
        <ListRow
          label="Naam"
          value={hasName ? name : 'Toevoegen'}
          onPress={() => router.push('/settings/name')}
        />
        <ListRow label="E-mailadres" value={email} />
      </ListSection>

      <ListSection
        title="Beveiliging"
        footer={
          biometry
            ? `Vraagt ${biometry} wanneer je de app opent of na een minuut terugkeert. Je blijft ingelogd.`
            : 'Stel eerst Face ID, Touch ID of een vingerafdruk in op je toestel om dit te gebruiken.'
        }
      >
        <ListRow
          label={`Vergrendelen met ${biometry ?? 'Face ID'}`}
          trailing={
            <Switch
              value={appLock.enabled}
              onValueChange={toggleAppLock}
              disabled={!biometry && !appLock.enabled}
              trackColor={{ true: colors.primary, false: colors.border }}
              accessibilityLabel={`Vergrendelen met ${biometry ?? 'Face ID'}`}
            />
          }
        />
      </ListSection>

      <ListSection title="Voorkeuren" footer="Vertalingen naar andere talen volgen later.">
        <ListRow
          label="Taal"
          value={languageText(profile)}
          onPress={() => router.push('/settings/language')}
        />
        <View style={styles.unitsRow}>
          <Text style={styles.unitsLabel}>Eenheden</Text>
          <SegmentedControl
            options={[
              { value: 'metric', label: 'kg, cm' },
              { value: 'imperial', label: 'lb, ft' },
            ]}
            value={profile.unit_system}
            onChange={changeUnits}
          />
        </View>
      </ListSection>

      <ListSection title="Gekoppelde apps">
        <ListRow
          label={Platform.OS === 'android' ? 'Health Connect' : 'Apple Health'}
          trailing={<Badge label="Binnenkort" />}
          disabled
        />
      </ListSection>

      <ListSection>
        <ListRow label="Uitloggen" destructive onPress={deleting ? undefined : () => run(signOut)} />
      </ListSection>

      <ListSection footer="Verwijdert je account en al je gegevens voorgoed. Dit kan niet ongedaan worden gemaakt.">
        <ListRow
          label={deleting ? 'Account wordt verwijderd…' : 'Account verwijderen'}
          destructive
          trailing={deleting ? <ActivityIndicator color={colors.error} /> : undefined}
          onPress={deleting ? undefined : confirmDeleteAccount}
          accessibilityHint="Vraagt eerst om bevestiging"
        />
      </ListSection>

      <Text style={styles.version}>Forged versie {Constants.expoConfig?.version ?? '–'}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 24, paddingBottom: 48 },
  error: { color: colors.error, fontSize: 14 },
  unitsRow: { padding: 16, gap: 10 },
  unitsLabel: { fontSize: 16, color: colors.text },
  version: { textAlign: 'center', fontSize: 13, color: colors.textMuted },
});
