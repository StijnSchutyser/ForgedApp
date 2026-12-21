import { router, Stack } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';

import HeaderIconButton from '../../components/HeaderIconButton';
import { colors } from '../../theme';

/** Settings screens get a normal header with a back button. Swiping back keeps working. */
export default function SettingsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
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
      <Stack.Screen name="name" options={{ title: 'Naam' }} />
      <Stack.Screen name="language" options={{ title: 'Taal' }} />
    </Stack>
  );
}
