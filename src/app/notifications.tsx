import { router, Stack, type Href } from 'expo-router';
import { Bell, Settings, Trash2 } from 'lucide-react-native';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import HeaderIconButton from '../components/HeaderIconButton';
import { ListSection } from '../components/List';
import EmptyState from '../components/EmptyState';
import { Icon } from '../design-system/Icon';
import { colors, icon, layout, space, touch, typography } from '../design-system/theme';
import NotificationRow from '../notifications/NotificationRow';
import { useNotifications } from '../notifications/NotificationsProvider';
import type { AppNotification } from '../notifications/types';

/** In-app notifications: new ones first, then the ones already read. */
export default function NotificationsScreen() {
  const { items, unreadCount, markRead, markAllRead, clearAll } = useNotifications();
  const unread = items.filter((n) => !n.read);
  const read = items.filter((n) => n.read);

  function open(notification: AppNotification) {
    markRead(notification.id);
    // Already here: only mark it as read.
    if (notification.href && notification.href !== '/notifications') router.push(notification.href as Href);
  }

  // Can't be undone, so ask first. Cancel is the default choice.
  function confirmClearAll() {
    Alert.alert('Alle meldingen wissen?', 'Je meldingen worden uit de lijst verwijderd. Dit kan niet ongedaan worden gemaakt.', [
      { text: 'Annuleren', style: 'cancel' },
      { text: 'Wissen', style: 'destructive', onPress: clearAll },
    ]);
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
        <EmptyState
          icon={Bell}
          title="Nog geen meldingen"
          body="Hier verschijnen herinneringen voor je workouts en nieuws over je voortgang."
        />
      ) : (
        <ScrollView contentContainerStyle={styles.container} contentInsetAdjustmentBehavior="automatic">
          <View style={styles.toolbar}>
            <Text style={styles.count}>{unreadCount > 0 ? `${unreadCount} nieuw` : 'Alles gelezen'}</Text>
            <View style={styles.actions}>
              {unreadCount > 0 && (
                <Pressable onPress={markAllRead} accessibilityRole="button" hitSlop={space[3]}>
                  <Text style={styles.markAll}>Alles als gelezen markeren</Text>
                </Pressable>
              )}
              <Pressable
                onPress={confirmClearAll}
                accessibilityRole="button"
                accessibilityLabel="Alle meldingen wissen"
                accessibilityHint="Vraagt eerst om bevestiging"
                hitSlop={(touch.ios - icon.sizeInline) / 2}
              >
                <Icon icon={Trash2} size={icon.sizeInline} color={colors.textSecondary} />
              </Pressable>
            </View>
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
  actions: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  markAll: { ...typography.label, color: colors.brandPrimary },
});
