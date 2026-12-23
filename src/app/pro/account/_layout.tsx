import { router, Stack } from 'expo-router';
import { Settings } from 'lucide-react-native';

import HeaderIconButton from '../../../components/HeaderIconButton';
import { stackScreenOptions } from '../../../design-system/navigation';

/** The Account tab of the professional side; the same bar as Profiel, with the settings button. */
export default function ProAccountLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="index"
        options={{
          title: 'Account',
          headerTitle: '',
          headerRight: () => (
            <HeaderIconButton
              icon={Settings}
              accessibilityLabel="Instellingen"
              onPress={() => router.push('/settings')}
            />
          ),
        }}
      />
    </Stack>
  );
}
