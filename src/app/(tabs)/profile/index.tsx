import { router } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { useAuth } from '../../../auth/AuthProvider';
import { ListRow, ListSection } from '../../../components/List';
import ProfileHeader from '../../../components/ProfileHeader';
import AccountSwitch from '../../../pro/AccountSwitch';
import { usePro } from '../../../pro/ProProvider';
import { planText } from '../../../pro/types';
import {
  ageText,
  displayName,
  experienceText,
  genderText,
  goalsText,
  heightText,
  weeklyGoalText,
  weightText,
} from '../../../profile/format';
import { useProfile } from '../../../profile/ProfileProvider';
import { colors, layout } from '../../../design-system/theme';

/** Profile tab: who you are and the answers from the onboarding, each editable. */
export default function ProfileScreen() {
  const { session } = useAuth();
  const { profile } = useProfile();
  const { account } = usePro();
  const email = session?.user.email ?? '';
  const name = displayName(profile, email);

  if (!profile) return null;

  const edit = (field: 'gender' | 'age' | 'body' | 'experience' | 'goals' | 'weekly-goal') => () =>
    router.push({ pathname: '/profile-edit/[field]', params: { field } });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      contentInsetAdjustmentBehavior="automatic"
    >
      <ProfileHeader name={name} detail={name !== email ? email : undefined} avatarUrl={profile.avatar_url}>
        <AccountSwitch />
      </ProfileHeader>

      <ListSection title="Over jou" footer="Tik op een gegeven om het aan te passen.">
        <ListRow label="Geslacht" value={genderText(profile)} onPress={edit('gender')} />
        <ListRow label="Leeftijd" value={ageText(profile)} onPress={edit('age')} />
        <ListRow label="Lengte" value={heightText(profile)} onPress={edit('body')} />
        <ListRow label="Gewicht" value={weightText(profile)} onPress={edit('body')} />
        <ListRow label="Ervaring" value={experienceText(profile)} onPress={edit('experience')} />
      </ListSection>

      <ListSection title="Doelen">
        <ListRow label="Mijn doelen" value={goalsText(profile)} onPress={edit('goals')} />
        <ListRow label="Weekdoel" value={weeklyGoalText(profile)} onPress={edit('weekly-goal')} />
      </ListSection>

      <ListSection title="Personal trainer" footer="Laat je trainer je QR-code scannen om je training te volgen.">
        <ListRow label="Koppelen met je trainer" onPress={() => router.push('/link-trainer')} />
      </ListSection>

      <ListSection title="Voor professionals">
        {account ? (
          <ListRow
            label="Professioneel account"
            value={planText(account)}
            accessibilityHint="Opent het beheer en je abonnement"
            onPress={() => router.push('/pro-account')}
          />
        ) : (
          <ListRow
            label="Forged voor professionals"
            detail="Volg je klanten op als personal trainer"
            onPress={() => router.push('/pro-info')}
          />
        )}
      </ListSection>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surfaceCanvas },
  container: { padding: layout.screenMargin, gap: layout.sectionGap },
});
