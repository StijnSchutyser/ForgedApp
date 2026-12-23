import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../../../auth/AuthProvider';
import Avatar from '../../../components/Avatar';
import { ListRow, ListSection } from '../../../components/List';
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
import { colors, layout, space, typography } from '../../../design-system/theme';

/** Profile tab: who you are and the answers from the onboarding, each editable. */
export default function ProfileScreen() {
  const { session } = useAuth();
  const { profile } = useProfile();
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
      <View style={styles.header}>
        <Avatar uri={profile.avatar_url} name={name} size={88} />
        <Text style={styles.name}>{name}</Text>
        {name !== email && <Text style={styles.email}>{email}</Text>}
      </View>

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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surfaceCanvas },
  container: { padding: layout.screenMargin, gap: layout.sectionGap },
  header: { alignItems: 'center', gap: space[1], paddingVertical: space[2] },
  name: { ...typography.title, color: colors.textPrimary, marginTop: space[2] },
  email: { ...typography.body, color: colors.textMuted },
});
