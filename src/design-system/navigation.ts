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
 * Main screens of the tabs (Home, Schema's, Voortgang): no top bar at all. The selected tab
 * already says where you are, so a title only takes space. The screen itself keeps its content
 * below the status bar (see ScreenScroll). The title text is still set, for screen readers.
 */
export const mainScreenOptions = { headerShown: false };
