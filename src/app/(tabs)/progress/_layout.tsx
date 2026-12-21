import { Stack } from 'expo-router';

import { mainScreenOptions, stackScreenOptions } from '../../../design-system/navigation';

/** The Voortgang tab: native tabs have no header of their own, so this tab gets a native Stack. */
export default function ProgressLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ title: "Voortgang", ...mainScreenOptions }} />
    </Stack>
  );
}
