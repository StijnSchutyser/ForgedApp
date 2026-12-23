import { Camera } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '../design-system/Icon';
import { colors, icon, radius, space, surfaces, typography } from '../design-system/theme';
import Avatar from './Avatar';
import Scene from './Scene';

type Props = {
  name: string;
  /** Quieter line under the name, e.g. the email address. */
  detail?: string;
  avatarUrl?: string | null;
  /** Makes the photo a button, with a camera on its edge. Leave out when it can't be changed here. */
  onPhotoPress?: () => void;
  /** The photo is being saved or deleted. */
  photoBusy?: boolean;
  /** Below the name, inside the panel. */
  children?: ReactNode;
};

/** Photo and name of a person on the glow: Profiel, the professional account and a client. */
export default function ProfileHeader({ name, detail, avatarUrl, onPhotoPress, photoBusy = false, children }: Props) {
  return (
    <Scene>
      <View style={styles.header}>
        {onPhotoPress ? (
          <Pressable
            style={({ pressed }) => [styles.photo, pressed && styles.pressed]}
            onPress={onPhotoPress}
            disabled={photoBusy}
            accessibilityRole="button"
            accessibilityLabel={avatarUrl ? 'Profielfoto wijzigen of verwijderen' : 'Profielfoto toevoegen'}
            accessibilityState={{ disabled: photoBusy, busy: photoBusy }}
          >
            <Avatar uri={avatarUrl} name={name} size={88} />
            <View style={styles.camera}>
              {photoBusy ? (
                <ActivityIndicator size="small" color={colors.textPrimary} />
              ) : (
                <Icon icon={Camera} size={icon.sizeInline} color={colors.textPrimary} />
              )}
            </View>
          </Pressable>
        ) : (
          <View style={styles.photo}>
            <Avatar uri={avatarUrl} name={name} size={88} />
          </View>
        )}
        <Text style={styles.name}>{name}</Text>
        {!!detail && <Text style={styles.detail}>{detail}</Text>}
        {children}
      </View>
    </Scene>
  );
}

const styles = StyleSheet.create({
  // On the panel colour, because the bright part of the glow is too light for text.
  header: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: space[1],
    margin: space[4],
    marginTop: space[12] * 2,
    paddingHorizontal: space[4],
    paddingBottom: space[6],
    ...surfaces.panel,
  },
  photo: { marginTop: -space[12], padding: space[1], borderRadius: radius.pill, backgroundColor: colors.surfaceCard },
  pressed: { opacity: 0.8 },
  camera: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: space[8],
    height: space[8],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.surfaceCard,
    backgroundColor: colors.surfaceRaised,
  },
  name: { ...typography.title, color: colors.textPrimary, textAlign: 'center' },
  detail: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
});
