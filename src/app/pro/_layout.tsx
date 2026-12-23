import { NativeTabs } from 'expo-router/native-tabs';

import { colors } from '../../design-system/theme';

/** Bottom tab bar of the professional side: the clients and the professional account. */
export default function ProTabLayout() {
  return (
    <NativeTabs tintColor={colors.brandPrimary}>
      <NativeTabs.Trigger name="(clients)" contentStyle={{ backgroundColor: colors.surfaceCanvas }}>
        <NativeTabs.Trigger.Label>Klanten</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person.2', selected: 'person.2.fill' }} md="group" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="account" contentStyle={{ backgroundColor: colors.surfaceCanvas }}>
        <NativeTabs.Trigger.Label>Account</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'briefcase', selected: 'briefcase.fill' }} md="work" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
