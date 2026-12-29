import { Platform } from 'react-native';
import type { AppSettings, Reminder } from '../types';
import { parseISODate } from '../utils/date';

const CHANNEL_ID = 'crop-diary-reminders';

export async function configureNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const Notifications = await import('expo-notifications');
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Crop Care Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 200, 150, 200],
        lightColor: '#2D6A42',
      });
    }
  } catch {
    // Notifications gracefully degrade in unsupported environments
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const Notifications = await import('expo-notifications');
    const current = await Notifications.getPermissionsAsync();
    if (current.status === 'granted') return true;
    const requested = await Notifications.requestPermissionsAsync();
    return requested.status === 'granted';
  } catch {
    return false;
  }
}

function isKindAllowed(reminder: Reminder, settings: AppSettings): boolean {
  if (!settings.notificationsEnabled || !reminder.enabled) return false;
  if (reminder.kind === 'watering') return settings.wateringNotifications;
  if (reminder.kind === 'fertilizer') return settings.fertilizerNotifications;
  if (reminder.kind === 'harvest') return settings.harvestNotifications;
  return true;
}

export async function scheduleReminderNotification(
  reminder: Reminder,
  cropName: string,
  settings: AppSettings
): Promise<string | undefined> {
  if (Platform.OS === 'web' || !isKindAllowed(reminder, settings)) return undefined;

  try {
    const granted = await requestNotificationPermission();
    if (!granted) return undefined;

    const Notifications = await import('expo-notifications');
    const [hourStr, minStr] = reminder.time.split(':');
    const hour = Math.min(23, Math.max(0, Number(hourStr ?? 7)));
    const minute = Math.min(59, Math.max(0, Number(minStr ?? 0)));

    const titlePrefix =
      reminder.kind === 'watering'
        ? 'Watering Reminder'
        : reminder.kind === 'fertilizer'
          ? 'Fertilizer Reminder'
          : 'Harvest Reminder';

    const content = {
      title: `${titlePrefix}: ${cropName}`,
      body: reminder.notes ? `${reminder.title} · ${reminder.notes}` : reminder.title,
      sound: true,
      data: { reminderId: reminder.id, cropId: reminder.cropId },
    };

    if (reminder.recurrence === 'daily') {
      return await Notifications.scheduleNotificationAsync({
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
          channelId: CHANNEL_ID,
        },
      });
    }

    const baseDate = parseISODate(reminder.date);
    baseDate.setHours(hour, minute, 0, 0);

    if (reminder.recurrence === 'weekly') {
      const weekday = baseDate.getDay() + 1; // 1 = Sunday .. 7 = Saturday
      return await Notifications.scheduleNotificationAsync({
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday,
          hour,
          minute,
          channelId: CHANNEL_ID,
        },
      });
    }

    // Once or biweekly: schedule next occurrence if in the future
    if (baseDate.getTime() <= Date.now() + 5000) {
      return undefined;
    }

    return await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: baseDate,
        channelId: CHANNEL_ID,
      },
    });
  } catch {
    return undefined;
  }
}

export async function cancelReminderNotification(notificationId?: string): Promise<void> {
  if (Platform.OS === 'web' || !notificationId) return;
  try {
    const Notifications = await import('expo-notifications');
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Ignore missing/expired notification IDs
  }
}

export async function sendTestNotification(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const granted = await requestNotificationPermission();
    if (!granted) return false;
    const Notifications = await import('expo-notifications');
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Crop Growth Diary',
        body: 'Notifications are active! You will receive watering, fertilizer, and harvest reminders.',
        sound: true,
      },
      trigger: null,
    });
    return true;
  } catch {
    return false;
  }
}
