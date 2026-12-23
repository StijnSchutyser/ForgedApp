import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const ANDROID_CHANNEL = 'default';

/** Android only shows notifications (and the question to allow them) once a channel exists. */
export async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL, {
    name: 'Meldingen',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}
