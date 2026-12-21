import { router, Stack, type Href } from 'expo-router';
import { Bell, Settings } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import HeaderIconButton from '../components/HeaderIconButton';
import { ListSection } from '../components/List';
import StatusHero from '../components/StatusHero';
import { colors, layout, space, typography } from '../design-system/theme';
import NotificationRow from '../notifications/NotificationRow';
import { useNotifications } from '../notifications/NotificationsProvider';
import type { AppNotification } from '../notifications/types';

/** In-app notifications: new ones first, then the ones already read. */
export default function NotificationsScreen() {
  const { items, unreadCount, markRead, markAllRead } = useNotifications();
  const unread = items.filter((n) => !n.read);
  const read = items.filter((n) => n.read);

  function open(notification: AppNotification) {
    markRead(notification.id);
    // Already here: only mark it as read.
    if (notification.href && notification.href !== '/notifications') router.push(notification.href as Href);
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderIconButton
              icon={Settings}
              accessibilityLabel="Instellingen voor meldingen"
              onPress={() => router.push('/settings')}
            />
          ),
        }}
      />
      {items.length === 0 ? (
        <View style={styles.empty}>
          <StatusHero
            icon={Bell}
            title="Nog geen meldingen"
            body="Hier verschijnen herinneringen voor je workouts en nieuws over je voortgang."
          />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
          <View style={styles.toolbar}>
            <Text style={styles.count}>{unreadCount > 0 ? `${unreadCount} nieuw` : 'Alles gelezen'}</Text>
            {unreadCount > 0 && (
              <Pressable onPress={markAllRead} accessibilityRole="button" hitSlop={space[3]}>
                <Text style={styles.markAll}>Alles als gelezen markeren</Text>
              </Pressable>
            )}
          </View>

          {unread.length > 0 && (
            <ListSection title="Nieuw">
              {unread.map((n) => (
                <NotificationRow key={n.id} notification={n} onPress={() => open(n)} />
              ))}
            </ListSection>
          )}
          {read.length > 0 && (
            <ListSection title="Eerder">
              {read.map((n) => (
                <NotificationRow key={n.id} notification={n} onPress={() => open(n)} />
              ))}
            </ListSection>
          )}
        </ScrollView>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: { padding: layout.screenMargin, gap: layout.sectionGap, paddingBottom: space[12] },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3] },
  count: { ...typography.label, color: colors.textMuted },
  markAll: { ...typography.label, color: colors.brandPrimary },
  empty: {
    flex: 1,
    justifyContent: 'center',
    padding: layout.screenMargin,
    backgroundColor: colors.surfaceCanvas,
  },
});
