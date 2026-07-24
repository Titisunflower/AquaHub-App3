// src/firebase/reportsService.js
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./config";
import { sortByCreatedAtDesc } from "../utils/sortByCreatedAt";

// Note: report photos are uploaded via Cloudinary (see src/services/cloudinaryService.js),
// not Firebase Storage — see that file for why, and for the one-time setup steps.

// Create a new leak / infrastructure report
export async function createReport({ userId, title, description, location, photoUrl }) {
  return addDoc(collection(db, "reports"), {
    userId,
    title,
    description,
    location,
    photoUrl: photoUrl || null,
    status: "Pending", // Pending -> In Progress -> Resolved
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

// Real-time subscription to a single customer's reports
export function subscribeToMyReports(userId, callback) {
  const q = query(collection(db, "reports"), where("userId", "==", userId));
  return onSnapshot(q, (snapshot) => {
    const reports = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(sortByCreatedAtDesc(reports));
  });
}

// Real-time subscription to ALL reports (for the WASAC admin dashboard)
export function subscribeToAllReports(callback) {
  const q = query(collection(db, "reports"));
  return onSnapshot(q, (snapshot) => {
    const reports = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(sortByCreatedAtDesc(reports));
  });
}

// Admin: update the status of a report (Pending / In Progress / Resolved)
export async function updateReportStatus(reportId, status, adminNote) {
  return updateDoc(doc(db, "reports", reportId), {
    status,
    adminNote: adminNote || "",
    updatedAt: serverTimestamp(),
  });
}
