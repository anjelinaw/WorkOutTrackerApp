import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

export const DAILY_REMINDER_ID = "daily-workout-reminder";
export const ANDROID_CHANNEL_ID = "fittrack-daily";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationSetup(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (Platform.OS === "android") {
    try {
      await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
        name: "Pengingat Olahraga Harian",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF6B4A",
      });
    } catch {
      // Aman diabaikan jika Expo Go Android menolak pembuatan channel
    }
  }

  return finalStatus === "granted";
}

// Cek apakah pengingat harian masih aktif (status tersimpan di OS)
export async function isDailyReminderEnabled(): Promise<boolean> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return scheduled.some((item) => item.identifier === DAILY_REMINDER_ID);
}

// Aktifkan / nonaktifkan pengingat harian dengan identifier tetap agar tidak dobel
export async function setDailyReminder(
  enabled: boolean,
  hour = 7,
  minute = 0
): Promise<boolean> {
  const granted = await ensureNotificationSetup();
  if (!granted && enabled) return false;

  // Selalu batalkan identifier lama terlebih dahulu agar tidak dobel
  await Notifications.cancelScheduledNotificationAsync(DAILY_REMINDER_ID).catch(() => {});

  if (!enabled) return false;

  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_REMINDER_ID,
    content: {
      title: "Waktunya Olahraga Harian!",
      body: "Target kalori harianmu menunggu. Ketuk untuk mulai pilih olahraga.",
      sound: true,
      data: { route: "/data" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: Platform.OS === "android" ? ANDROID_CHANNEL_ID : undefined,
    },
  });

  return true;
}

// Tetap pertahankan fungsi lokal instan & 5 detik yang sudah ada
export async function sendInstantNotification(title: string, body: string, route = "/data") {
  await ensureNotificationSetup();
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true, data: { route } },
    trigger: null,
  });
}

export async function sendScheduledNotification(seconds: number, title: string, body: string, route = "/tutorial") {
  await ensureNotificationSetup();
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true, data: { route } },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      channelId: Platform.OS === "android" ? ANDROID_CHANNEL_ID : undefined,
    },
  });
}
