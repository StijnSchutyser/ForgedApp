import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CalendarDays, ChartLine, ClipboardList, House, User, Users, type LucideIcon } from 'lucide-react-native';

import { Icon } from '../../design-system/Icon';
import { TAB_BAR_HEIGHT, tabBarBottom } from '../../design-system/tabBar.web';
import { colors, layout, radius, space, typography } from '../../design-system/theme';
import { usePro } from '../../pro/ProProvider';

const tab = (title: string, icon: LucideIcon) => ({
  title,
  tabBarIcon: ({ focused }: { focused: boolean }) => (
    <Icon icon={icon} color={focused ? colors.brandPrimary : colors.textPrimary} />
  ),
});

/** Only a browser knows this style, so the types of React Native don't. */
const BLUR = { backdropFilter: 'blur(28px) saturate(1.4)', WebkitBackdropFilter: 'blur(28px) saturate(1.4)' } as object;

/** The tab bar of the web version. A browser has no system tab bar; the tabs are those of _layout.tsx. */
export default function TabLayout() {
  const { mode } = usePro();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brandPrimary,
        tabBarInactiveTintColor: colors.textPrimary,
        // A frosted bar that floats over the screen, like the one iOS draws.
        tabBarStyle: {
          position: 'absolute',
          left: layout.screenMargin,
          right: layout.screenMargin,
          bottom: tabBarBottom(bottom),
          height: TAB_BAR_HEIGHT,
          paddingBottom: 0,
          paddingHorizontal: space[1],
          borderRadius: radius.pill,
          borderWidth: 1,
          borderTopWidth: 1,
          borderColor: colors.edge,
          borderTopColor: colors.edgeLight,
          backgroundColor: colors.glassBar,
          ...BLUR,
        },
        tabBarItemStyle: { marginVertical: space[1], borderRadius: radius.pill, overflow: 'hidden' },
        tabBarActiveBackgroundColor: colors.surfaceRaised,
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
        <Tabs.Screen name="planning" options={tab('Planning', CalendarDays)} />
      </Tabs.Protected>
      <Tabs.Screen name="profile" options={tab('Profiel', User)} />
    </Tabs>
  );
}
