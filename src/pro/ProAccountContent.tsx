import { router } from 'expo-router';
import { BriefcaseBusiness } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { useAuth } from '../auth/AuthProvider';
import { openActionSheet } from '../components/ActionSheet';
import { Badge, ListRow, ListSection } from '../components/List';
import ProfileHeader from '../components/ProfileHeader';
import { FieldMessage } from '../components/TextField';
import { useTabBarRoom } from '../design-system/tabBar';
import { colors, layout, typography } from '../design-system/theme';
import { displayName } from '../profile/format';
import { useProfile } from '../profile/ProfileProvider';
import { useProfilePhoto } from '../profile/useProfilePhoto';
import AccountSwitch from './AccountSwitch';
import { deleteProAccount } from './proApi';
import { usePro } from './ProProvider';
import { planText } from './types';

/** Managing the professional account: what clients see, the subscription and billing. */
export default function ProAccountContent({ onStopped }: { onStopped?: () => void }) {
  const { session } = useAuth();
  const { profile } = useProfile();
  const { account, refresh } = usePro();
  const photo = useProfilePhoto();
  const room = useTabBarRoom();
  const [stopping, setStopping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!session || !account) return null;
  const name = displayName(profile, 'Jouw naam');

  function confirmStop(userId: string) {
    openActionSheet({
      icon: BriefcaseBusiness,
      title: 'Professioneel account stopzetten?',
      body: 'De koppelingen met al je klanten en je planning verdwijnen. Je eigen account en workouts blijven.',
      actions: [
        {
          label: 'Account stopzetten',
          variant: 'danger',
          onPress: async () => {
            setStopping(true);
            setError(null);
            try {
              await deleteProAccount(userId);
            } catch {
              setError('Stopzetten is niet gelukt. Probeer het opnieuw.');
              setStopping(false);
              return;
            }
            onStopped?.();
            await refresh();
          },
        },
      ],
      cancel: 'Behouden',
    });
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { paddingBottom: layout.screenMargin + room }]}
      contentInsetAdjustmentBehavior="automatic"
    >
      <ProfileHeader
        name={account.business_name ?? name}
        detail={account.business_name ? name : undefined}
        avatarUrl={profile?.avatar_url}
        onPhotoPress={photo.change}
        photoBusy={photo.busy}
      >
        <AccountSwitch />
      </ProfileHeader>
      {photo.error && <FieldMessage text={photo.error} />}

      <ListSection title="Zichtbaar voor je klanten" footer="Zonder praktijknaam zien je klanten je eigen naam.">
        <ListRow
          label="Praktijknaam"
          value={account.business_name ?? 'Toevoegen'}
          oneLine="value"
          onPress={() => router.push('/business-name')}
        />
      </ListSection>

      <ListSection title="Abonnement" footer="Betalen kan nog niet. Je hoeft hier nu niets in te stellen.">
        <ListRow label="Type abonnement" value={planText(account)} />
        <ListRow label="Betaalmethode" trailing={<Badge label="Binnenkort" />} disabled />
        <ListRow label="Facturen" trailing={<Badge label="Binnenkort" />} disabled />
      </ListSection>

      {error && <FieldMessage text={error} />}
      <ListSection>
        <ListRow
          label={stopping ? 'Account wordt stopgezet…' : 'Professioneel account stopzetten'}
          destructive
          onPress={stopping ? undefined : () => confirmStop(session.user.id)}
          accessibilityHint="Vraagt eerst om bevestiging"
        />
      </ListSection>
      <Text style={styles.email}>Ingelogd als {session.user.email}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: layout.screenMargin, gap: layout.sectionGap },
  email: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
});
