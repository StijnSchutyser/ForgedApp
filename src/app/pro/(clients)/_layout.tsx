import { Stack } from 'expo-router';

import { mainScreenOptions, stackScreenOptions } from '../../../design-system/navigation';

/** The Klanten tab. */
export default function ClientsLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ title: 'Klanten', ...mainScreenOptions }} />
    </Stack>
  );
}
