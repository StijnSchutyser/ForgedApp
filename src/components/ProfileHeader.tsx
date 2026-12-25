import { Camera } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, typography } from '../design-system/theme';
import Avatar from './Avatar';

type Props = {
  name: string;
  /** Quieter line under the name, e.g. what a client works on. */
  detail?: string;
  avatarUrl?: string | null;
  /** Makes the photo a button, with a camera on its edge. Leave out when it can't be changed here. */
  onPhotoPress?: () => void;
  /** The photo is being saved or deleted. */
  photoBusy?: boolean;
  /** Below the photo and name. */
  children?: ReactNode;
};

/** Photo and name of a person, on one line: Profiel, the professional account and a client. */
export default function ProfileHeader({ name, detail, avatarUrl, onPhotoPress, photoBusy = false, children }: Props) {
  const avatar = <Avatar uri={avatarUrl} name={name} size={64} />;
  return (
    <View style={styles.header}>
      <View style={styles.person}>
        {onPhotoPress ? (
          <Pressable
            style={({ pressed }) => pressed && styles.pressed}
            onPress={onPhotoPress}
            disabled={photoBusy}
            accessibilityRole="button"
            accessibilityLabel={avatarUrl ? 'Profielfoto wijzigen of verwijderen' : 'Profielfoto toevoegen'}
            accessibilityState={{ disabled: photoBusy, busy: photoBusy }}
          >
            {avatar}
            <View style={styles.camera}>
              {photoBusy ? (
                <ActivityIndicator size="small" color={colors.textPrimary} />
              ) : (
                <Icon icon={Camera} size={icon.sizeSmall} color={colors.textPrimary} />
              )}
            </View>
          </Pressable>
        ) : (
          avatar
        )}
        <View style={styles.texts}>
          <Text style={styles.name} accessibilityRole="header">
            {name}
          </Text>
          {!!detail && <Text style={styles.detail}>{detail}</Text>}
        </View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: space[4] },
  person: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  texts: { flex: 1, gap: space[1] },
  pressed: { opacity: 0.8 },
  camera: {
    position: 'absolute',
    right: -space[1],
    bottom: -space[1],
    width: space[6] + space[1],
    height: space[6] + space[1],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.surfaceCanvas,
    backgroundColor: colors.surfaceRaised,
  },
  name: { ...typography.title, color: colors.textPrimary },
  detail: { ...typography.body, color: colors.textSecondary },
});
