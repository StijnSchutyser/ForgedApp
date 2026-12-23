import Constants from 'expo-constants';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { BellOff, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { useAuth } from '../../auth/AuthProvider';
import { deleteAccount, signOut } from '../../auth/authActions';
import { openActionSheet } from '../../components/ActionSheet';
import Avatar from '../../components/Avatar';
import { Badge, ListRow, ListSection } from '../../components/List';
import SegmentedControl from '../../components/SegmentedControl';
import { FieldMessage } from '../../components/TextField';
import { useNotifications } from '../../notifications/NotificationsProvider';
import { displayName, languageText } from '../../profile/format';
import { updateProfile, uploadAvatar } from '../../profile/profileApi';
import { useProfile } from '../../profile/ProfileProvider';
import type { UnitSystem } from '../../profile/types';
import { useAppLock } from '../../security/AppLockProvider';
import { colors, layout, space, typography } from '../../design-system/theme';

export default function SettingsScreen() {
  const { session } = useAuth();
  const { profile, refresh } = useProfile();
  const appLock = useAppLock();
  const notifications = useNotifications();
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

  // Deleting can't be undone, so always ask first. Closing the sheet changes nothing.
  function confirmDeleteAccount() {
    openActionSheet({
      icon: Trash2,
      title: 'Account verwijderen?',
      body: 'Je profiel, je profielfoto en al je gegevens worden definitief verwijderd. Dit kan niet ongedaan worden gemaakt.',
      actions: [{ label: 'Account verwijderen', variant: 'danger', onPress: removeAccount }],
      cancel: 'Account houden',
    });
  }

  async function removeAccount() {
    setDeleting(true);
    // On success the app signs out and shows the login screen by itself.
    await run(() => deleteAccount(userId));
    setDeleting(false);
  }

  async function toggleNotifications(value: boolean) {
    const permission = await notifications.setEnabled(value);
    if (value && permission === 'blocked') {
      openActionSheet({
        icon: BellOff,
        title: 'Meldingen staan uit',
        body: `Zet meldingen voor Forged aan in de ${SYSTEM_SETTINGS}.`,
        actions: [{ label: 'Open instellingen', onPress: notifications.openSystemSettings }],
      });
    }
  }

  const biometry = appLock.biometryLabel;

  return (
    <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
      {error && <FieldMessage text={error} />}

      <ListSection title="Account">
        <ListRow
          label="Profielfoto"
          leading={<Avatar uri={profile.avatar_url} name={name} size={40} />}
          trailing={uploading ? <ActivityIndicator color={colors.textPrimary} /> : undefined}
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
              trackColor={{ true: colors.brandPrimary, false: colors.surfaceRaised }}
              thumbColor={Platform.OS === 'android' ? colors.textPrimary : undefined}
              ios_backgroundColor={colors.surfaceRaised}
              accessibilityLabel={`Vergrendelen met ${biometry ?? 'Face ID'}`}
            />
          }
        />
      </ListSection>

      <ListSection
        title="Meldingen"
        footer={
          notifications.permission === 'blocked'
            ? `Meldingen staan uit in de ${SYSTEM_SETTINGS}. Zet ze daar aan om herinneringen te krijgen.`
            : `Herinneringen en nieuws over je voortgang, ook op je vergrendelscherm. Geluid en stijl pas je aan in de ${SYSTEM_SETTINGS}.`
        }
      >
        <ListRow
          label="Meldingen toestaan"
          trailing={
            <Switch
              value={notifications.enabled}
              onValueChange={toggleNotifications}
              trackColor={{ true: colors.brandPrimary, false: colors.surfaceRaised }}
              thumbColor={Platform.OS === 'android' ? colors.textPrimary : undefined}
              ios_backgroundColor={colors.surfaceRaised}
              accessibilityLabel="Meldingen toestaan"
            />
          }
        />
        <ListRow
          label={SYSTEM_SETTINGS}
          onPress={notifications.openSystemSettings}
          accessibilityHint="Opent de meldingsinstellingen van je toestel"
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
        <ListRow label="Strava" trailing={<Badge label="Binnenkort" />} disabled />
      </ListSection>

      <ListSection>
        <ListRow label="Uitloggen" destructive onPress={deleting ? undefined : () => run(signOut)} />
      </ListSection>

      {/* No footer here: the confirmation alert already says it can't be undone. */}
      <ListSection>
        <ListRow
          label={deleting ? 'Account wordt verwijderd…' : 'Account verwijderen'}
          destructive
          trailing={deleting ? <ActivityIndicator color={colors.danger} /> : undefined}
          onPress={deleting ? undefined : confirmDeleteAccount}
          accessibilityHint="Vraagt eerst om bevestiging"
        />
      </ListSection>

      <Text style={styles.version}>Forged versie {Constants.expoConfig?.version ?? '–'}</Text>
    </ScrollView>
  );
}

/** Name of the system settings, as people know them on their phone. */
const SYSTEM_SETTINGS = Platform.OS === 'ios' ? 'iPhone-instellingen' : 'Android-instellingen';

const styles = StyleSheet.create({
  container: { padding: layout.screenMargin, gap: layout.sectionGap, paddingBottom: space[12] },
  unitsRow: { padding: space[4], gap: space[3] },
  unitsLabel: { ...typography.body, color: colors.textPrimary },
  version: { ...typography.caption, textAlign: 'center', color: colors.textMuted },
});
