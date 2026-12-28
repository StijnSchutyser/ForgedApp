import { Image, StyleSheet, View } from 'react-native';

import { colors, radius } from '../design-system/theme';

/** The soft ball of colour of the rest timer, from lilac to amber. Text on it is dark (on-brand). */
export default function Orb({ size }: { size: number }) {
  const shape = { width: size, height: size };
  return (
    <View style={[styles.orb, shape]} pointerEvents="none">
      <Image source={require('../../assets/backdrop/orb.jpg')} style={shape} fadeDuration={0} accessibilityIgnoresInvertColors />
      <View style={styles.edge} />
    </View>
  );
}

const styles = StyleSheet.create({
  orb: { borderRadius: radius.pill, overflow: 'hidden' },
  edge: { ...StyleSheet.absoluteFill, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.shine },
});
