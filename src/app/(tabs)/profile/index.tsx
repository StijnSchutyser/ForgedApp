import { router } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { useAuth } from '../../../auth/AuthProvider';
import { trainerName } from '../../../checkIns/trainers';
import Avatar from '../../../components/Avatar';
import { ListRow, ListSection } from '../../../components/List';
import ProfileHeader from '../../../components/ProfileHeader';
import { FieldMessage } from '../../../components/TextField';
import { useForms } from '../../../forms/FormsProvider';
import { FORM_KEYS, FORMS } from '../../../forms/questions';
import AccountSwitch from '../../../pro/AccountSwitch';
import ProAccountContent from '../../../pro/ProAccountContent';
import { usePro } from '../../../pro/ProProvider';
import { useTrainers } from '../../../pro/TrainersProvider';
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
import { useProfilePhoto } from '../../../profile/useProfilePhoto';
import { useTabBarRoom } from '../../../design-system/tabBar';
import { layout } from '../../../design-system/theme';

/** Profile tab: the account of the side that is open. The switch between them is at the top of both. */
export default function ProfileScreen() {
  const { mode } = usePro();
  return mode === 'pro' ? <ProAccountContent /> : <PersonalProfile />;
}

/** Your account (tap the photo to change it) and the answers from the onboarding, each editable. */
function PersonalProfile() {
  const { session } = useAuth();
  const { profile } = useProfile();
  const { account } = usePro();
  const { forms } = useForms();
  const { trainers: linked } = useTrainers();
  const photo = useProfilePhoto();
  const room = useTabBarRoom();
  const email = session?.user.email ?? '';
  const name = displayName(profile, email);

  if (!profile) return null;
  const hasName = !!(profile.first_name || profile.last_name);

  const edit = (field: 'gender' | 'age' | 'body' | 'experience' | 'goals' | 'weekly-goal') => () =>
    router.push({ pathname: '/profile-edit/[field]', params: { field } });

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { paddingBottom: layout.screenMargin + room }]}
      contentInsetAdjustmentBehavior="automatic"
    >
      <ProfileHeader
        name={name}
        avatarUrl={profile.avatar_url}
        onPhotoPress={photo.change}
        photoBusy={photo.busy}
      >
        <AccountSwitch />
      </ProfileHeader>
      {photo.error && <FieldMessage text={photo.error} />}

      <ListSection title="Account">
        <ListRow
          label="Naam"
          value={hasName ? name : 'Toevoegen'}
          oneLine="value"
          onPress={() => router.push('/profile-name')}
        />
        <ListRow label="E-mailadres" value={email} oneLine="value" />
      </ListSection>

      <ListSection title="Over jou">
        <ListRow label="Geslacht" value={genderText(profile)} onPress={edit('gender')} />
        <ListRow label="Leeftijd" value={ageText(profile)} onPress={edit('age')} />
        <ListRow label="Lengte" value={heightText(profile)} onPress={edit('body')} />
        <ListRow label="Gewicht" value={weightText(profile)} onPress={edit('body')} />
        <ListRow label="Ervaring" value={experienceText(profile)} onPress={edit('experience')} />
      </ListSection>

      <ListSection title="Doelen">
        <ListRow
          label="Mijn doelen"
          badge={String(profile.goals.length)}
          spokenValue={goalsText(profile)}
          onPress={edit('goals')}
        />
        <ListRow label="Weekdoel" value={weeklyGoalText(profile)} onPress={edit('weekly-goal')} />
      </ListSection>

      <ListSection title="Personal Trainer">
        {linked.length === 0 ? (
          <ListRow label="Koppelen met je Personal Trainer" onPress={() => router.push('/link-trainer')} />
        ) : (
          linked.map((trainer) => (
            <ListRow
              key={trainer.trainer_id}
              label={trainerName(trainer)}
              detail="Volgt je workouts en stuurt je schema’s"
              leading={<Avatar uri={trainer.avatar_url} name={trainerName(trainer)} seed={trainer.trainer_id} size={40} />}
              accessibilityHint="Toont wat je deelt, en waar je de koppeling stopt"
              onPress={() => router.push('/link-trainer')}
            />
          ))
        )}
        {FORM_KEYS.filter((key) => linked.length || forms?.some((f) => f.form === key)).map((key) => (
          <ListRow
            key={key}
            label={FORMS[key].title}
            value={forms?.some((f) => f.form === key) ? 'Ingevuld' : 'Nog invullen'}
            onPress={() => router.push({ pathname: '/form/[form]', params: { form: key } })}
          />
        ))}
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
            detail="Volg je klanten op als Personal Trainer"
            onPress={() => router.push('/pro-info')}
          />
        )}
      </ListSection>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: layout.screenMargin, gap: layout.sectionGap },
});
