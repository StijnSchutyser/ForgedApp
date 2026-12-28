import { useHeaderHeight } from 'expo-router/build/react-navigation/elements/Header/useHeaderHeight';
import type { ReactNode } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';

import { colors } from '../design-system/theme';

/** Soft spots of colour on carbon, with a little grain so they show no bands. Pictures, so they look the same everywhere. */
const PICTURES = {
  /** Every ordinary screen: only a glow along the edges. */
  page: require('../../assets/backdrop/page.jpg'),
  /** The moments that count: signing in, Home, a finished workout. */
  home: require('../../assets/backdrop/home.jpg'),
  /** Behind the rest timer. */
  rest: require('../../assets/backdrop/rest.jpg'),
};

export type BackdropTone = keyof typeof PICTURES;

/** The background of a screen. As large as the window; `offset` is how far below its top the parent starts. */
export default function Backdrop({ tone = 'page', offset = 0 }: { tone?: BackdropTone; offset?: number }) {
  const { width, height } = useWindowDimensions();
  return (
    <View style={styles.clip} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Image source={PICTURES[tone]} style={{ position: 'absolute', top: -offset, width, height }} resizeMode="stretch" fadeDuration={0} />
    </View>
  );
}

/** Puts the backdrop behind the content of a screen; the top bar shows the part above it (see navigation.tsx). */
export function OnBackdrop({ tone, children }: { tone: BackdropTone; children: ReactNode }) {
  const offset = useHeaderHeight();
  return (
    <View style={styles.screen}>
      <Backdrop tone={tone} offset={offset} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { ...StyleSheet.absoluteFill, overflow: 'hidden', backgroundColor: colors.surfaceCanvas },
  screen: { flex: 1 },
});
