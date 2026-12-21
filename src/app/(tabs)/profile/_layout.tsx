import { router, Stack } from 'expo-router';
import { Settings } from 'lucide-react-native';

import HeaderIconButton from '../../../components/HeaderIconButton';
import { colors } from '../../../theme';

/**
 * The Profile tab has its own native header (like Settings), so the settings button
 * gets the same look as the back button in Settings.
 */
export default function ProfileLayout() {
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
      <Stack.Screen
        name="index"
        options={{
          title: 'Profiel',
          headerRight: () => (
            <HeaderIconButton
              icon={Settings}
              accessibilityLabel="Instellingen"
              onPress={() => router.push('/settings')}
              size={24}
            />
          ),
        }}
      />
    </Stack>
  );
}
