// src/firebase/usersService.js
import { doc, getDoc } from "firebase/firestore";
import { db } from "./config";

// Admin-only lookup: fetch a customer's profile (name/phone/email/address)
// by their uid, so admins can see who to contact about a report.
export async function getUserProfile(userId) {
  if (!userId) return null;
  const snap = await getDoc(doc(db, "users", userId));
  return snap.exists() ? snap.data() : null;
}
