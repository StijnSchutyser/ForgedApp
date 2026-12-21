/**
 * Forged — Inter font files for expo-font. Kept apart from theme.ts so that importing colours or
 * sizes never depends on the font files. The five static files live in assets/fonts/
 * (see assets/fonts/README.md). Loaded once in src/app/_layout.tsx.
 *
 * Usage (root layout):
 *   import { useFonts } from 'expo-font';
 *   import { fonts } from '../design-system/fonts';
 *   const [loaded] = useFonts(fonts);
 */
export const fonts = {
  'Inter-Regular': require('../../assets/fonts/Inter_18pt-Regular.ttf'),
  'Inter-Medium': require('../../assets/fonts/Inter_18pt-Medium.ttf'),
  'Inter-SemiBold': require('../../assets/fonts/Inter_18pt-SemiBold.ttf'),
  'Inter-Title': require('../../assets/fonts/Inter_24pt-SemiBold.ttf'),
  'Inter-Display': require('../../assets/fonts/Inter_28pt-Bold.ttf'),
};
