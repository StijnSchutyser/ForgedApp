import { DarkTheme } from 'expo-router';
import type { ReactElement } from 'react';

import Backdrop, { OnBackdrop, type BackdropTone } from '../components/Backdrop';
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

/** Header of a native stack (TopBar): system bar on the backdrop of the screen, Inter titles. */
export const stackScreenOptions = {
  headerStyle: { backgroundColor: 'transparent' },
  headerBackground: () => <Backdrop />,
  headerShadowVisible: false,
  headerTintColor: colors.textPrimary,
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

/** Screens with a backdrop of their own; every other one has 'page'. */
const TONES: Record<string, BackdropTone> = {
  login: 'home',
  onboarding: 'home',
  'workout/done': 'home',
  'workout/rest': 'rest',
};

/** These hold a navigator, whose own screens have a backdrop. */
const NAVIGATORS = ['(tabs)', 'settings'];

type LayoutProps = { route: { name: string }; options: { presentation?: string }; children: ReactElement };

/** `screenLayout` of every stack: the backdrop behind each screen. A sheet is a plain dark surface. */
export function screenLayout({ route, options, children }: LayoutProps) {
  if (options.presentation === 'formSheet' || NAVIGATORS.includes(route.name)) return children;
  return <OnBackdrop tone={TONES[route.name] ?? 'page'}>{children}</OnBackdrop>;
}

/** The same for the Home tab. */
export const homeLayout = ({ children }: LayoutProps) => <OnBackdrop tone="home">{children}</OnBackdrop>;
