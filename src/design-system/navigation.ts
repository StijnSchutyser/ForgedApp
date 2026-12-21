import { DarkTheme } from 'expo-router';

import { colors, typography } from './theme';

/** Navigation theme: dark surfaces from the design system, so no white flashes between screens. */
export const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.brandPrimary,
    background: colors.surfaceCanvas,
    card: colors.surfaceCard,
    text: colors.textPrimary,
    border: colors.borderDivider,
    notification: colors.danger,
  },
};

/** Header of a native stack (TopBar): system bar, brand colours, Inter titles. */
export const stackScreenOptions = {
  headerStyle: { backgroundColor: colors.surfaceCanvas },
  headerShadowVisible: false,
  headerTintColor: colors.brandPrimary,
  headerTitleStyle: { fontFamily: typography.headline.fontFamily, color: colors.textPrimary },
  headerBackButtonDisplayMode: 'minimal' as const,
  contentStyle: { backgroundColor: colors.surfaceCanvas },
};

/**
 * Main screens (Home, Profiel). DESIGN.md asks for a large title that collapses on iOS, but in
 * Expo Go on iOS 26 the native large title inside the native tabs stays invisible (tested in
 * the simulator, also without any custom style). Until that is checked in a development build,
 * main screens use the regular native title, which does show.
 * To try the large title again: return { headerLargeTitleEnabled: true } for iOS and add
 * headerLargeTitleStyle: { fontFamily: typography.display.fontFamily, color: colors.textPrimary }
 * to stackScreenOptions.
 */
export const mainScreenOptions = {};
