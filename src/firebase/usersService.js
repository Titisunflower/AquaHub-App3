// src/firebase/usersService.js
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "./config";

// Admin-only lookup: fetch a customer's profile (name/phone/email/address)
// by their uid, so admins can see who to contact about a report.
export async function getUserProfile(userId) {
  if (!userId) return null;
  const snap = await getDoc(doc(db, "users", userId));
  return snap.exists() ? snap.data() : null;
}

// Stores this device's Expo push token on the customer's profile so admins
// can notify them when a report they submitted is updated.
export async function savePushToken(userId, expoPushToken) {
  if (!userId || !expoPushToken) return;
  await updateDoc(doc(db, "users", userId), { expoPushToken });
}
