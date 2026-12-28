import { Stack } from 'expo-router';

import { mainScreenOptions, screenLayout, stackScreenOptions } from '../../../design-system/navigation';
import WithWorkoutBar from '../../../workouts/WithWorkoutBar';

/** The Schema's tab: native tabs have no header of their own, so this tab gets a native Stack. */
export default function PlansLayout() {
  return (
    <WithWorkoutBar>
      <Stack screenOptions={stackScreenOptions} screenLayout={screenLayout}>
        <Stack.Screen name="index" options={{ title: "Schema's", ...mainScreenOptions }} />
      </Stack>
    </WithWorkoutBar>
  );
}
