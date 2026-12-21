import { router, Stack } from 'expo-router';
import { Settings } from 'lucide-react-native';

import HeaderIconButton from '../../../components/HeaderIconButton';
import { mainScreenOptions, stackScreenOptions } from '../../../design-system/navigation';

/** The Profile tab: a main screen with a large title on iOS and the settings button on the right. */
export default function ProfileLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="index"
        options={{
          title: 'Profiel',
          ...mainScreenOptions,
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
