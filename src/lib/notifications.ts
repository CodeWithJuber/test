/**
 * Prayer Notifications Service
 * Uses the Web Notifications API to alert users at prayer times
 */

export interface NotificationSettings {
  enabled: boolean;
  prayerAlerts: {
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
  };
  minutesBefore: number; // Alert X minutes before prayer
  sound: boolean;
}

const STORAGE_KEY = 'deensphere_notifications';

// Default notification settings
export const defaultNotificationSettings: NotificationSettings = {
  enabled: false,
  prayerAlerts: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  minutesBefore: 5,
  sound: true,
};

/**
 * Check if browser supports notifications
 */
export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

/**
 * Get current notification permission status
 */
export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

/**
 * Request notification permission from user
 */
export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!isNotificationSupported()) return 'unsupported';

  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return 'denied';
  }
}

/**
 * Get stored notification settings
 */
export function getNotificationSettings(): NotificationSettings {
  if (typeof window === 'undefined') return defaultNotificationSettings;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return { ...defaultNotificationSettings, ...JSON.parse(stored) };
    }
  } catch (error) {
    console.error('Error reading notification settings:', error);
  }

  return defaultNotificationSettings;
}

/**
 * Save notification settings
 */
export function saveNotificationSettings(settings: NotificationSettings): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving notification settings:', error);
  }
}

/**
 * Show a prayer notification
 */
export function showPrayerNotification(
  prayerName: string,
  time: string,
  options?: { body?: string; icon?: string }
): void {
  if (!isNotificationSupported()) return;
  if (Notification.permission !== 'granted') return;

  const notification = new Notification(`${prayerName} Prayer Time`, {
    body: options?.body || `It's time for ${prayerName} prayer (${time})`,
    icon: options?.icon || '/favicon.svg',
    badge: '/favicon.svg',
    tag: `prayer-${prayerName.toLowerCase()}`,
    requireInteraction: true,
    silent: false,
  });

  // Auto-close after 30 seconds
  setTimeout(() => notification.close(), 30000);

  notification.onclick = () => {
    window.focus();
    notification.close();
  };
}

/**
 * Show a reminder notification (before prayer time)
 */
export function showReminderNotification(
  prayerName: string,
  minutesBefore: number
): void {
  if (!isNotificationSupported()) return;
  if (Notification.permission !== 'granted') return;

  const notification = new Notification(`${prayerName} Prayer Reminder`, {
    body: `${prayerName} prayer is in ${minutesBefore} minutes. Prepare for prayer.`,
    icon: '/favicon.svg',
    badge: '/favicon.svg',
    tag: `reminder-${prayerName.toLowerCase()}`,
    silent: false,
  });

  // Auto-close after 15 seconds
  setTimeout(() => notification.close(), 15000);

  notification.onclick = () => {
    window.focus();
    notification.close();
  };
}

/**
 * Schedule a notification for a specific time
 * Returns a timeout ID that can be used to cancel
 */
export function scheduleNotification(
  prayerName: string,
  prayerTimeMs: number,
  minutesBefore: number = 0
): NodeJS.Timeout | null {
  const now = Date.now();
  const notifyAt = prayerTimeMs - (minutesBefore * 60 * 1000);
  const delay = notifyAt - now;

  // Don't schedule if time has passed
  if (delay < 0) return null;

  return setTimeout(() => {
    if (minutesBefore > 0) {
      showReminderNotification(prayerName, minutesBefore);
    } else {
      const time = new Date(prayerTimeMs).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      showPrayerNotification(prayerName, time);
    }
  }, delay);
}

/**
 * Parse prayer time string (HH:MM) to milliseconds since midnight
 */
export function parsePrayerTime(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  const now = new Date();
  const prayerDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hours,
    minutes,
    0,
    0
  );
  return prayerDate.getTime();
}

/**
 * Schedule all prayer notifications for today
 * Returns cleanup function to cancel all scheduled notifications
 */
export function scheduleAllNotifications(
  prayerTimes: Record<string, string>,
  settings: NotificationSettings
): () => void {
  if (!settings.enabled) return () => {};
  if (Notification.permission !== 'granted') return () => {};

  const timeouts: NodeJS.Timeout[] = [];
  const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;

  prayers.forEach((prayer) => {
    const prayerKey = prayer.toLowerCase() as keyof typeof settings.prayerAlerts;
    if (!settings.prayerAlerts[prayerKey]) return;

    const timeStr = prayerTimes[prayer];
    if (!timeStr) return;

    const prayerTimeMs = parsePrayerTime(timeStr.split(' ')[0]);

    // Schedule reminder notification
    if (settings.minutesBefore > 0) {
      const reminderTimeout = scheduleNotification(
        prayer,
        prayerTimeMs,
        settings.minutesBefore
      );
      if (reminderTimeout) timeouts.push(reminderTimeout);
    }

    // Schedule exact time notification
    const exactTimeout = scheduleNotification(prayer, prayerTimeMs, 0);
    if (exactTimeout) timeouts.push(exactTimeout);
  });

  // Return cleanup function
  return () => {
    timeouts.forEach(clearTimeout);
  };
}
