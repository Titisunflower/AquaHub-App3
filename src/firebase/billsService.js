// src/firebase/billsService.js
import { collection, query, where, onSnapshot, addDoc, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./config";
import { sortByCreatedAtDesc } from "../utils/sortByCreatedAt";

// Real-time subscription to a customer's bills/payment history.
// Bill documents are expected under the "bills" collection with shape:
// { userId, period: "June 2026", amountDue, amountPaid, status: "Paid"|"Unpaid", dueDate, createdAt }
export function subscribeToMyBills(userId, callback) {
  const q = query(collection(db, "bills"), where("userId", "==", userId));
  return onSnapshot(q, (snapshot) => {
    const bills = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(sortByCreatedAtDesc(bills));
  });
}

// Admin: issue a new bill for a customer. Shows up instantly on their
// Billing screen via the subscription above.
export async function createBill({ userId, period, amountDue, dueDate }) {
  return addDoc(collection(db, "bills"), {
    userId,
    period,
    amountDue,
    amountPaid: 0,
    status: "Unpaid",
    dueDate,
    createdAt: serverTimestamp(),
  });
}

// Marks a bill as paid in full via MTN MoMo (simulated payment processor —
// see PaymentScreen). Writes a real Firestore update; only the "processor"
// step is simulated, the resulting Paid status is real data.
export async function payBill(billId, amountDue) {
  return updateDoc(doc(db, "bills", billId), {
    amountPaid: amountDue,
    status: "Paid",
    paidAt: serverTimestamp(),
  });
}
