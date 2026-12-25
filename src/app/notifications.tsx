import { router, Stack, type Href } from 'expo-router';
import { Bell, Settings } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import HeaderIconButton from '../components/HeaderIconButton';
import { ListSection } from '../components/List';
import EmptyState from '../components/EmptyState';
import { colors, layout, space, typography } from '../design-system/theme';
import NotificationRow from '../notifications/NotificationRow';
import { useNotifications } from '../notifications/NotificationsProvider';
import type { AppNotification } from '../notifications/types';
import { usePro } from '../pro/ProProvider';

/** In-app notifications: new ones first, then the ones already read. */
export default function NotificationsScreen() {
  const { items, unreadCount, markRead, markAllRead } = useNotifications();
  const { account, mode, switchTo } = usePro();
  const [opening, setOpening] = useState<AppNotification | null>(null);
  const unread = items.filter((n) => !n.read);
  const read = items.filter((n) => n.read);

  function open(notification: AppNotification) {
    markRead(notification.id);
    // Already here: only mark it as read.
    if (notification.href && notification.href !== '/notifications') setOpening(notification);
  }

  // One list for both sides of the app: first open the side the screen is on, then the screen itself.
  useEffect(() => {
    if (!opening) return;
    const side = opening.side ?? 'personal';
    if (side === 'pro' && !account) return setOpening(null);
    if (mode !== side) return switchTo(side);
    setOpening(null);
    router.push(opening.href as Href);
  }, [opening, account, mode, switchTo]);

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
        <EmptyState
          icon={Bell}
          title="Nog geen meldingen"
          body="Hier verschijnen herinneringen, nieuws over je voortgang en berichten over je Personal Trainer of klanten."
        />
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
});
