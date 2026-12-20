import { Stack } from 'expo-router';

import { colors } from '../../../theme';

/**
 * Native tabs have no header of their own, so the Home tab gets a native Stack
 * (like the Profile tab). The (home) folder name is not part of the URL: Home stays "/".
 */
export default function HomeLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Home' }} />
    </Stack>
  );
}
