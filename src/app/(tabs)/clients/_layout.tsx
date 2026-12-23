import { Stack } from 'expo-router';

import { stackScreenOptions } from '../../../design-system/navigation';

/** The Klanten tab: like Profiel no title in the bar, only the button at the top right (set by the screen). */
export default function ClientsLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ title: 'Klanten', headerTitle: '' }} />
    </Stack>
  );
}
