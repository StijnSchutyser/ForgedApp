import { router, Stack } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';

import HeaderIconButton from '../../components/HeaderIconButton';
import { screenLayout, stackScreenOptions } from '../../design-system/navigation';

/** Settings screens get a normal header with a back button. Swiping back keeps working. */
export default function SettingsLayout() {
  return (
    <Stack screenOptions={stackScreenOptions} screenLayout={screenLayout}>
      <Stack.Screen
        name="index"
        options={{
          title: 'Instellingen',
          // The first settings screen has no automatic back button, so add one.
          headerLeft: () => (
            <HeaderIconButton
              icon={ChevronLeft}
              accessibilityLabel="Terug naar profiel"
              onPress={() => router.back()}
            />
          ),
        }}
      />
      <Stack.Screen name="export" options={{ title: '' }} />
    </Stack>
  );
}
