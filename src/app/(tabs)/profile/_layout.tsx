import { router, Stack } from 'expo-router';
import { Settings } from 'lucide-react-native';

import HeaderIconButton from '../../../components/HeaderIconButton';
import { screenLayout, stackScreenOptions } from '../../../design-system/navigation';
import WithWorkoutBar from '../../../workouts/WithWorkoutBar';

/** The Profile tab: no title, only the settings button at the top right. */
export default function ProfileLayout() {
  return (
    <WithWorkoutBar>
      <Stack screenOptions={stackScreenOptions} screenLayout={screenLayout}>
        <Stack.Screen
          name="index"
          options={{
            title: 'Profiel',
            // No visible title (like the other tabs), but the bar stays for the settings button.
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
    </WithWorkoutBar>
  );
}
