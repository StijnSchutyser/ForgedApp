import { NativeTabs } from 'expo-router/native-tabs';

import { colors } from '../../design-system/theme';

/**
 * Bottom tab bar: the native system tab bar (Liquid Glass on iOS 26, the Material navigation
 * bar on Android). Icons are system icons: SF Symbols on iOS (sf), Material Symbols on
 * Android (md). The dark navigation theme from the root layout keeps the background dark.
 */
export default function TabLayout() {
  return (
    <NativeTabs tintColor={colors.brandPrimary}>
      <NativeTabs.Trigger name="(home)" contentStyle={{ backgroundColor: colors.surfaceCanvas }}>
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile" contentStyle={{ backgroundColor: colors.surfaceCanvas }}>
        <NativeTabs.Trigger.Label>Profiel</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person', selected: 'person.fill' }} md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
