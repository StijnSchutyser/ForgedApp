import { Stack } from 'expo-router';

import { mainScreenOptions, stackScreenOptions } from '../../../design-system/navigation';

/**
 * Native tabs have no header of their own, so the Home tab gets a native Stack.
 * Main screen: on iOS a large title that collapses while scrolling.
 * The (home) folder name is not part of the URL: Home stays "/".
 */
export default function HomeLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ title: 'Home', ...mainScreenOptions }} />
    </Stack>
  );
}
