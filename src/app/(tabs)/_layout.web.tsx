import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChartLine, ClipboardList, House, User, Users, type LucideIcon } from 'lucide-react-native';

import { Icon } from '../../design-system/Icon';
import { colors, space, touch, typography } from '../../design-system/theme';
import { usePro } from '../../pro/ProProvider';

const tab = (title: string, icon: LucideIcon) => ({
  title,
  tabBarIcon: ({ focused }: { focused: boolean }) => (
    <Icon icon={icon} color={focused ? colors.brandPrimary : colors.textMuted} />
  ),
});

/** Room for the icon with its label. */
const BAR_HEIGHT = touch.android + space[2];

/** The tab bar of the web version. A browser has no system tab bar; the tabs are those of _layout.tsx. */
export default function TabLayout() {
  const { mode } = usePro();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brandPrimary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          height: BAR_HEIGHT + bottom,
          backgroundColor: colors.surfaceCard,
          borderTopColor: colors.borderDivider,
        },
        tabBarLabelStyle: { fontFamily: typography.label.fontFamily },
        tabBarLabelPosition: 'below-icon',
        sceneStyle: { backgroundColor: colors.surfaceCanvas },
      }}
    >
      <Tabs.Protected guard={mode === 'personal'} redirectTo="clients">
        <Tabs.Screen name="(home)" options={tab('Home', House)} />
        <Tabs.Screen name="plans" options={tab("Schema's", ClipboardList)} />
        <Tabs.Screen name="progress" options={tab('Voortgang', ChartLine)} />
      </Tabs.Protected>
      <Tabs.Protected guard={mode === 'pro'} redirectTo="(home)">
        <Tabs.Screen name="clients" options={tab('Klanten', Users)} />
      </Tabs.Protected>
      <Tabs.Screen name="profile" options={tab('Profiel', User)} />
    </Tabs>
  );
}
