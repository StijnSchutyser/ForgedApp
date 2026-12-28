import { Image, StyleSheet, Text, View } from 'react-native';

import { initials } from '../profile/format';
import { personGradient } from '../design-system/gradient';
import { colors, typography } from '../design-system/theme';

type Props = {
  uri?: string | null;
  name: string;
  /** Decides the colours behind the initials: the id of the person, so they stay the same after a new name. */
  seed?: string;
  size?: number;
};

/** Round profile photo; without a photo the initials, on colours of that person's own. */
export default function Avatar({ uri, name, seed = name, size = 48 }: Props) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (uri) {
    return <Image source={{ uri }} style={[shape, styles.image]} accessibilityIgnoresInvertColors />;
  }
  return (
    <View style={[shape, styles.placeholder, personGradient(seed)]}>
      <Text style={[styles.initials, { fontSize: size * 0.38 }]}>{initials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { backgroundColor: colors.surfaceRaised },
  placeholder: { borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  // Size follows the avatar, so only the family comes from the type scale.
  initials: { fontFamily: typography.title.fontFamily, color: colors.textPrimary },
});
