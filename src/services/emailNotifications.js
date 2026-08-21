// src/services/emailNotifications.js
//
// Real email notifications via EmailJS — free (200 emails/month), no credit
// card, and its "Public Key" is explicitly designed to be safe in client-side
// code (unlike a typical API secret): it can only trigger YOUR pre-made
// templates with YOUR content, never send arbitrary email.
//
// SETUP (do this once — see SETUP.md for the full walkthrough):
// 1. Go to https://www.emailjs.com and sign up free (just email + name).
// 2. Add an Email Service (e.g. connect your Gmail) — copy its Service ID.
// 3. Create an Email Template with these variables: {{to_email}}, {{to_name}},
//    {{report_title}}, {{status}}, {{note}} — copy its Template ID.
// 4. Account → General → copy your Public Key.
// 5. Paste all three below.

const SERVICE_ID = "service_2y4qavg";
const TEMPLATE_ID = "template_7dnh6cn";
const PUBLIC_KEY = "Y2zd1v8YMEkv19u-j";

const SEND_URL = "https://api.emailjs.com/api/v1.0/email/send";

export async function sendStatusUpdateEmail({ toEmail, toName, reportTitle, status, note }) {
  if (!toEmail || SERVICE_ID === "YOUR_SERVICE_ID") return;

  await fetch(SEND_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: SERVICE_ID,
      template_id: TEMPLATE_ID,
      user_id: PUBLIC_KEY,
      template_params: {
        to_email: toEmail,
        to_name: toName || "AquaHub customer",
        report_title: reportTitle,
        status,
        note: note || "",
      },
    }),
  });
}
