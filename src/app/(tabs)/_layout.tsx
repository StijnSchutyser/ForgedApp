import { DefaultTheme, ThemeProvider } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';

import { colors } from '../../theme';

// White background behind the tabs, so iOS 26 shows no flash when switching tabs.
const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background },
};

/**
 * Bottom tab bar: the native system tab bar. On iOS 26 and later it uses Liquid Glass.
 * Add new tabs here with a NativeTabs.Trigger (and a matching file or folder here).
 * Icons: SF Symbols on iOS (sf), Material Symbols on Android (md).
 */
export default function TabLayout() {
  return (
    <ThemeProvider value={theme}>
      <NativeTabs tintColor={colors.text}>
        <NativeTabs.Trigger name="(home)">
          <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="profile">
          <NativeTabs.Trigger.Label>Profiel</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: 'person', selected: 'person.fill' }} md="person" />
        </NativeTabs.Trigger>
      </NativeTabs>
    </ThemeProvider>
  );
}
