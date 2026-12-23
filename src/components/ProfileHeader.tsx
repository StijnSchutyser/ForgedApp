import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, space, surfaces, typography } from '../design-system/theme';
import Avatar from './Avatar';
import Scene from './Scene';

type Props = {
  name: string;
  /** Quieter line under the name, e.g. the email address. */
  detail?: string;
  avatarUrl?: string | null;
  /** Below the name, inside the panel. */
  children?: ReactNode;
};

/** Photo and name of a person on the glow: Profiel, the professional account and a client. */
export default function ProfileHeader({ name, detail, avatarUrl, children }: Props) {
  return (
    <Scene>
      <View style={styles.header}>
        <View style={styles.photo}>
          <Avatar uri={avatarUrl} name={name} size={88} />
        </View>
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
  name: { ...typography.title, color: colors.textPrimary, textAlign: 'center' },
  detail: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
});
