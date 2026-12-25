// The web version has no notifications outside the app: a browser can't plan them. Everything the app
// asks for is here and does nothing, so the list behind the bell keeps working.
// Values and types that don't do anything come straight from the package.
export { AndroidImportance } from 'expo-notifications/build/NotificationChannelManager.types';
export { IosAuthorizationStatus } from 'expo-notifications/build/NotificationPermissions.types';
export { SchedulableTriggerInputTypes } from 'expo-notifications/build/Notifications.types';

export const DEFAULT_ACTION_IDENTIFIER = 'expo.modules.notifications.actions.DEFAULT';

const nothing = async () => {};
const subscription = () => ({ remove() {} });
const permission = async () => ({ granted: false, status: 'denied', canAskAgain: false, expires: 'never' });

export const getPermissionsAsync = permission;
export const requestPermissionsAsync = permission;
export const getPresentedNotificationsAsync = async () => [];
export const scheduleNotificationAsync = nothing;
export const cancelScheduledNotificationAsync = nothing;
export const cancelAllScheduledNotificationsAsync = nothing;
export const dismissNotificationAsync = nothing;
export const setNotificationCategoryAsync = nothing;
export const setNotificationChannelAsync = nothing;
export const setNotificationHandler = () => {};
export const clearLastNotificationResponse = () => {};
export const useLastNotificationResponse = () => null;
export const addNotificationReceivedListener = subscription;
export const addNotificationResponseReceivedListener = subscription;
