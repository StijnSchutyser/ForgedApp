import { Stack } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { LogBox } from 'react-native';

import { colors } from '../../design-system/theme';
import { usePro } from '../../pro/ProProvider';

// Expected when switching sides: the tab bar is built again, and the open tab stays open.
LogBox.ignoreLogs(['NativeTabs remounted']);

const content = { backgroundColor: colors.surfaceCanvas };

/**
 * Bottom tab bar: the native system tab bar (Liquid Glass on iOS 26, the Material navigation
 * bar on Android). Icons are system icons: SF Symbols on iOS (sf), Material Symbols on
 * Android (md). The dark navigation theme from the root layout keeps the background dark.
 *
 * Both sides of the app share it: the user's own training, or (with a professional account) their
 * clients. Profiel is on both, so whoever switches there stays there and only the other tabs change.
 */
export default function TabLayout() {
  const { mode } = usePro();
  return (
    <NativeTabs tintColor={colors.brandPrimary}>
      <Stack.Protected guard={mode === 'personal'} redirectTo="clients">
        <NativeTabs.Trigger name="(home)" contentStyle={content}>
          <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="plans" contentStyle={content}>
          <NativeTabs.Trigger.Label>Schema's</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            sf={{ default: 'list.bullet.clipboard', selected: 'list.bullet.clipboard.fill' }}
            md="assignment"
          />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="progress" contentStyle={content}>
          <NativeTabs.Trigger.Label>Voortgang</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="chart.line.uptrend.xyaxis" md="show_chart" />
        </NativeTabs.Trigger>
      </Stack.Protected>
      <Stack.Protected guard={mode === 'pro'} redirectTo="(home)">
        <NativeTabs.Trigger name="clients" contentStyle={content}>
          <NativeTabs.Trigger.Label>Klanten</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'person.2', selected: 'person.2.fill' }} md="group" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="planning" contentStyle={content}>
          <NativeTabs.Trigger.Label>Planning</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
        </NativeTabs.Trigger>
      </Stack.Protected>
      <NativeTabs.Trigger name="profile" contentStyle={content}>
        <NativeTabs.Trigger.Label>Profiel</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person', selected: 'person.fill' }} md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
