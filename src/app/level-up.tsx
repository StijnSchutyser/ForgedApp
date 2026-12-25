import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { PartyPopper, Sparkles, Star } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../auth/AuthProvider';
import PrimaryButton from '../components/PrimaryButton';
import Scene from '../components/Scene';
import { FieldMessage } from '../components/TextField';
import { Icon } from '../design-system/Icon';
import { colors, icon, layout, space, typography } from '../design-system/theme';
import { isHigherLevel } from '../experience/rules';
import { experienceChange, updateProfile } from '../profile/profileApi';
import { useProfile } from '../profile/ProfileProvider';
import { EXPERIENCE_LEVELS, type ProfileUpdate } from '../profile/types';
import { errorText } from '../lib/errors';

/**
 * Bottom sheet: congratulations, your training earned you a higher experience level.
 * Accept it, or keep the current one. The level is only saved after that choice.
 */
export default function LevelUpSheet() {
  const params = useLocalSearchParams<{ to: string; weeks: string; perWeek: string }>();
  const { session } = useAuth();
  const { profile, refresh } = useProfile();
  const { bottom } = useSafeAreaInsets();
  // Remember the old level: after accepting, the profile already has the new one.
  const [from] = useState(() => EXPERIENCE_LEVELS.find((l) => l.key === profile?.training_experience));
  const [saving, setSaving] = useState<'accept' | 'keep' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const to = EXPERIENCE_LEVELS.find((l) => l.key === params.to);
  const valid = !!from && !!to && isHigherLevel(to.key, from.key);

  useEffect(() => {
    if (!valid) router.back();
    else if (Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [valid]);

  if (!valid || !session) return null;

  async function save(choice: 'accept' | 'keep', changes: ProfileUpdate) {
    if (!session) return;
    setSaving(choice);
    setError(null);
    try {
      await updateProfile(session.user.id, changes);
      await refresh();
      router.back();
    } catch (e) {
      setError(errorText(e, 'Opslaan mislukt. Probeer het opnieuw.'));
      setSaving(null);
    }
  }

  return (
    <View style={[styles.sheet, { paddingBottom: Platform.OS === 'ios' ? space[4] : bottom + space[4] }]}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Scene icon={to.icon} />
        <View style={[styles.confetti, styles.confettiLeft]}>
          <Icon icon={PartyPopper} color={colors.textPrimary} />
        </View>
        <View style={[styles.confetti, styles.confettiRight]}>
          <Icon icon={Sparkles} color={colors.textPrimary} />
        </View>
        <View style={[styles.confetti, styles.confettiLow]}>
          <Icon icon={Star} size={icon.sizeSmall} color={colors.onBrand} />
        </View>
      </View>

      <View style={styles.text}>
        <Text style={styles.title} accessibilityRole="header">
          Proficiat, je bent een niveau hoger!
        </Text>
        <Text style={styles.body}>
          Je trainde {params.weeks} van de laatste 52 weken, gemiddeld {params.perWeek?.replace('.0', '').replace('.', ',')} keer per
          week. Wil je je ervaring bijwerken van {from.label} naar {to.label}?
        </Text>
      </View>

      <View style={styles.actions}>
        {error && <FieldMessage text={error} />}
        <PrimaryButton
          label={`Doorgaan als ${to.label}`}
          onPress={() => save('accept', experienceChange(to.key))}
          loading={saving === 'accept'}
          disabled={saving === 'keep'}
        />
        <PrimaryButton
          label={`${from.label} blijven`}
          variant="plain"
          onPress={() =>
            save('keep', { training_experience_declined: to.key === 'advanced' ? 'advanced' : 'intermediate' })
          }
          loading={saving === 'keep'}
          disabled={saving === 'accept'}
        />
      </View>
    </View>
  );
}

// iOS already keeps the sheet's content above the home indicator. No flex: 1 here: the sheet takes its height from this content.
const styles = StyleSheet.create({
  sheet: {
    padding: layout.screenMargin,
    paddingTop: space[6],
    gap: space[6],
    backgroundColor: colors.surfaceCard,
  },
  confetti: { position: 'absolute' },
  confettiLeft: { left: '12%', top: '18%' },
  confettiRight: { right: '12%', top: '14%' },
  confettiLow: { right: '14%', bottom: '18%' },
  text: { gap: space[2] },
  title: { ...typography.display, color: colors.textPrimary, textAlign: 'center' },
  body: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  actions: { gap: space[2] },
});
