import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space, touch } from './theme';

/** Room for the icon with its label. */
export const TAB_BAR_HEIGHT = touch.android + space[3];

/** How far the floating tab bar stays above the edge of the screen; an iPhone has a line to swipe there. */
export const tabBarBottom = (inset: number) => Math.max(inset - space[2], space[3]);

/** The tab bar floats over the screen, so the content ends this much earlier. */
export function useTabBarRoom() {
  return TAB_BAR_HEIGHT + tabBarBottom(useSafeAreaInsets().bottom);
}
