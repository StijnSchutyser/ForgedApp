import { Image, StyleSheet, Text, View } from 'react-native';

import { initials } from '../profile/format';
import { colors, typography } from '../design-system/theme';

/** Round profile photo; shows initials when there is no photo. */
export default function Avatar({ uri, name, size = 48 }: { uri?: string | null; name: string; size?: number }) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (uri) {
    return <Image source={{ uri }} style={[shape, styles.image]} accessibilityIgnoresInvertColors />;
  }
  return (
    <View style={[shape, styles.placeholder]}>
      <Text style={[styles.initials, { fontSize: size * 0.38 }]}>{initials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { backgroundColor: colors.surfaceRaised },
  placeholder: { backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  // Size follows the avatar, so only the family comes from the type scale.
  initials: { fontFamily: typography.title.fontFamily, color: colors.textPrimary },
});
