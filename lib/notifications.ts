import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import {
  ARABIC_NAMES, PRAYERS, PrayerName, Settings, Times,
} from './types';
import {
  getLocation, getSettings, setPrayerStatus,
} from './storage';
import { addDay, isoDate, parseTime } from './date';
import { applyOffsets, getTodaysTimes } from './prayer-times';

/**
 * Platform-specific notes on "non-dismissable" notifications:
 *  - Android: we set `sticky: true` on the primary notification so it behaves
 *    as an ongoing event. Users on some Android versions can still dismiss
 *    via long-press settings; truly non-dismissable behavior requires a
 *    foreground service, which is outside the Expo managed workflow.
 *  - iOS: Apple does not allow truly non-dismissable notifications. As the
 *    closest-available behavior we set interruptionLevel "timeSensitive" and
 *    re-deliver the reminder at +15, +30, and +45 min until the user confirms
 *    by tapping an action.
 */

export const CATEGORY_PRAYER = 'prayer-time';
export const ACTION_PRAYED = 'PRAYED';
export const ACTION_SNOOZE = 'SNOOZE_15';

const CHANNEL_PREFIX = 'prayer-';
const NOTIF_ID_PREFIX = 'pot-prayer-';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function ensureNotificationPermissions(): Promise<boolean> {
  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === 'granted') return true;
  const req = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: true,
      allowSound: true,
      allowCriticalAlerts: true,
      provideAppNotificationSettings: true,
      allowProvisional: false,
    },
  });
  return req.status === 'granted';
}

export async function setupCategoriesAndChannels(): Promise<void> {
  await Notifications.setNotificationCategoryAsync(CATEGORY_PRAYER, [
    {
      identifier: ACTION_PRAYED,
      buttonTitle: 'I prayed',
      options: { opensAppToForeground: false },
    },
    {
      identifier: ACTION_SNOOZE,
      buttonTitle: 'Remind me in 15 min',
      options: { opensAppToForeground: false },
    },
  ]);
  if (Platform.OS === 'android') {
    for (const p of PRAYERS) {
      await Notifications.setNotificationChannelAsync(CHANNEL_PREFIX + p, {
        name: `${p} prayer`,
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
        vibrationPattern: [0, 400, 200, 400],
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: false,
        showBadge: true,
      });
    }
  }
}

function idsFor(prayer: PrayerName, date: string): string[] {
  const base = `${NOTIF_ID_PREFIX}${date}-${prayer}`;
  return [`${base}-main`, `${base}-fu1`, `${base}-fu2`, `${base}-fu3`];
}

export async function cancelAllPrayerNotifications(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const n of scheduled) {
    if (n.identifier.startsWith(NOTIF_ID_PREFIX)) {
      try {
        await Notifications.cancelScheduledNotificationAsync(n.identifier);
      } catch {
        // ignore — identifier may have already fired or been cancelled
      }
    }
  }
}

export async function cancelForPrayer(prayer: PrayerName, date: string): Promise<void> {
  for (const id of idsFor(prayer, date)) {
    try { await Notifications.cancelScheduledNotificationAsync(id); } catch {}
    try { await Notifications.dismissNotificationAsync(id); } catch {}
  }
}

function buildContent(
  prayer: PrayerName,
  date: string,
  isFollowUp: boolean,
): Notifications.NotificationContentInput {
  const content: Notifications.NotificationContentInput = {
    title: isFollowUp ? `Reminder: ${prayer}` : `It's time for ${prayer}`,
    body: `${prayer} · ${ARABIC_NAMES[prayer]} — Have you prayed?`,
    categoryIdentifier: CATEGORY_PRAYER,
    data: { prayer, date, isFollowUp },
    sound: 'default',
    sticky: !isFollowUp, // Android ongoing flag for the primary notification.
    autoDismiss: false,
    priority: Notifications.AndroidNotificationPriority.MAX,
    interruptionLevel: 'timeSensitive',
  };
  return content;
}

export async function scheduleDay(
  date: string,
  times: Times,
  settings: Settings,
): Promise<void> {
  if (!settings.notifications.enabled) return;
  const now = Date.now();
  for (const prayer of PRAYERS) {
    if (!settings.notifications.perPrayer[prayer]) continue;
    const base = parseTime(date, times[prayer]);
    const ids = idsFor(prayer, date);
    const offsets = [0, 15, 30, 45]; // main + 3 follow-ups
    for (let i = 0; i < ids.length; i++) {
      const at = new Date(base.getTime() + offsets[i] * 60 * 1000);
      if (at.getTime() <= now) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: ids[i],
        content: buildContent(prayer, date, i > 0),
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: at,
          channelId: Platform.OS === 'android' ? CHANNEL_PREFIX + prayer : undefined,
        },
      });
    }
  }
}

export async function rescheduleAllFromSettings(): Promise<void> {
  const settings = await getSettings();
  const loc = await getLocation();
  if (!loc) return;

  await setupCategoriesAndChannels();
  await cancelAllPrayerNotifications();

  const today = isoDate();
  const tomorrow = addDay(today, 1);
  for (const date of [today, tomorrow]) {
    try {
      const { times } = await getTodaysTimes(
        date, loc.latitude, loc.longitude, settings.method, settings.school,
      );
      const offset = applyOffsets(times.times, settings.offsets);
      await scheduleDay(date, offset, settings);
    } catch {
      // network failure for tomorrow is fine — we'll retry on next app open.
    }
  }
}

export async function snoozePrayer(prayer: PrayerName, minutes = 15): Promise<void> {
  const at = new Date(Date.now() + minutes * 60 * 1000);
  const id = `${NOTIF_ID_PREFIX}snooze-${prayer}-${Date.now()}`;
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: buildContent(prayer, isoDate(at), true),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: at,
      channelId: Platform.OS === 'android' ? CHANNEL_PREFIX + prayer : undefined,
    },
  });
}

export async function handleActionResponse(
  response: Notifications.NotificationResponse,
): Promise<{ prayer: PrayerName; action: 'prayed' | 'snoozed' | 'tapped' } | null> {
  const data = response.notification.request.content.data as {
    prayer?: PrayerName; date?: string;
  } | null;
  if (!data?.prayer || !data.date) return null;
  const { prayer, date } = data;
  const actionId = response.actionIdentifier;
  if (actionId === ACTION_PRAYED) {
    await setPrayerStatus(date, prayer, 'prayed');
    await cancelForPrayer(prayer, date);
    return { prayer, action: 'prayed' };
  }
  if (actionId === ACTION_SNOOZE) {
    await snoozePrayer(prayer, 15);
    return { prayer, action: 'snoozed' };
  }
  return { prayer, action: 'tapped' };
}
