/** What a notification is about. Decides its icon. */
export type NotificationKind = 'welcome' | 'plan' | 'workout' | 'reminder' | 'streak' | 'form' | 'report';

/** One notification in the in-app list behind the bell. */
export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  /** ISO date and time. */
  createdAt: string;
  read: boolean;
  /** Screen to open when tapped, e.g. '/plans'. */
  href?: string;
  /** 'pro' when that screen is on the professional side; otherwise it is on the user's own side. */
  side?: 'pro';
};

/** What the operating system allows. 'blocked': denied, and only the system settings can change that. */
export type OsPermission = 'granted' | 'undetermined' | 'blocked';
