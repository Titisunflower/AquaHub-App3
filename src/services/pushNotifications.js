// src/services/pushNotifications.js
//
// Real Expo push notifications — no paid backend needed. Customers register
// their device once (getting an Expo push token) and we store it on their
// Firestore profile; the admin app then calls Expo's push API directly when
// a report's status changes.
//
// NOTE: iOS Simulators cannot receive real remote push notifications (an
// Apple platform limitation, not an Expo one) — this only shows up on a
// physical device.
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function registerForPushNotificationsAsync() {
  if (!Device.isDevice) return null;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  let status = existing.status;
  if (status !== "granted") {
    const request = await Notifications.requestPermissionsAsync();
    status = request.status;
  }
  if (status !== "granted") return null;

  const { data: token } = await Notifications.getExpoPushTokenAsync();
  return token;
}

export async function sendPushNotification(expoPushToken, title, body) {
  if (!expoPushToken) return;
  await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ to: expoPushToken, sound: "default", title, body }),
  });
}
