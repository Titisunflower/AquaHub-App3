# AquaHub — Full Setup Guide

A water-service reporting app for WASAC customers, built with **React Native (Expo)** and **Firebase**.

You don't need to know how to code to preview this. You just need:
1. A computer with [Node.js](https://nodejs.org) installed (the free "LTS" version)
2. The free **Expo Go** app on your phone (search "Expo Go" on the App Store or Google Play)
3. A free [Firebase](https://console.firebase.google.com) account (just your Google account)

---

## Step 1 — Install the project

Open a terminal (on Windows: "Command Prompt" or "PowerShell"; on Mac: "Terminal"), navigate into this folder, then run:

```
npm install
```

This downloads everything the app needs. It can take a few minutes — that's normal.

---

## Step 2 — Set up Firebase (your app's backend)

Firebase is what stores your users, reports, and bills — think of it as the app's brain, hosted for free by Google.

1. Go to **https://console.firebase.google.com** and click **"Add project"**. Name it `AquaHub` and finish the wizard (you can turn off Google Analytics, it isn't needed).
2. Once inside your project, click the **`</>`** (Web) icon to register a new web app. Give it any nickname and click "Register app".
3. Firebase will show you a code block containing a `firebaseConfig` object with values like `apiKey`, `projectId`, etc. Copy those values.
4. Open **`src/firebase/config.js`** in this project and paste your values into the `firebaseConfig` object near the top of the file, replacing the placeholder text.
5. Still in the Firebase console, turn on these two things from the left sidebar:
   - **Build → Authentication → Get started → Sign-in method → Email/Password → Enable**
   - **Build → Firestore Database → Create database → Start in test mode**

   ("Test mode" is fine while you're building and demoing the app. Before a real public launch you'd want to tighten the security rules — see the note at the bottom.)

   **Note:** Firebase Storage requires a paid "Blaze" plan (a credit card on file) just to enable it, even if you never exceed the free quota. To avoid needing a card at all, this app uploads report photos to **Cloudinary** instead — a genuinely free image-hosting service with no card required. Set that up next.

---

## Step 2b — Set up Cloudinary (for report photos)

1. Go to **https://cloudinary.com** and click "Sign up free" — no credit card required.
2. On your Dashboard home page, copy your **Cloud name** (shown near the top).
3. Click the gear/Settings icon → **Upload** tab → scroll down to **Upload presets** → click **Add upload preset**.
4. Set **Signing Mode** to **Unsigned** (this lets the app upload photos directly without a secret key inside it). Save, then copy the preset's name.
5. Open **`src/services/cloudinaryService.js`** in this project and paste your Cloud name and preset name into the two constants near the top of the file.

That's it — photo uploads go to Cloudinary for free, while accounts, reports, and bills all still live in Firebase.

---

## Step 2c — Set up EmailJS (for email notifications, optional)

Customers get real push notifications automatically. To also send them an email whenever WASAC updates a report:

1. Go to **https://www.emailjs.com** and sign up free (just your email + name, no credit card).
2. **Email Services** → add a service (e.g. connect your Gmail) → copy its **Service ID**.
3. **Email Templates** → create a new template using these variable names (so the app's data fills them in correctly): `{{to_email}}`, `{{to_name}}`, `{{report_title}}`, `{{status}}`, `{{note}}`. Copy its **Template ID**.
4. **Account** → **General** → copy your **Public Key**.
5. Open **`src/services/emailNotifications.js`** and paste all three values into the constants near the top of the file.

Until you do this, the app quietly skips sending emails (push notifications still work either way) — so it's safe to leave for later if you're short on time.

---

## Step 3 — Run the app

Back in your terminal, run:

```
npx expo start
```

A QR code will appear in the terminal / browser window.

- **On your phone:** open the **Expo Go** app and scan that QR code. AquaHub will open right there on your phone — no app store, no build step.
- **On a computer:** press `w` in the terminal to open it in a web browser instead (some native-only features like the camera won't work in the browser preview).

Any time a file changes, the app on your phone refreshes automatically.

---

## Step 4 — Try it out

1. Tap **"Create an account"** and sign up as a normal customer.
2. From the Home screen, tap **"Report an issue"** — take or choose a photo, describe the problem, and submit.
3. Check **"My reports"** to see the live status timeline (Pending → In Progress → Resolved).
4. Check **Billing** — it'll say "No bill yet" until a bill document exists in Firestore (see below).
5. On the login screen, try **"Forgot password?"** — it sends a real password reset email via Firebase.
6. On Welcome or Profile, try the **EN / RW** language toggle — the whole customer experience switches to Kinyarwanda.

### Creating a WASAC admin account
There's no public "sign up as admin" button (for security — customers shouldn't be able to make themselves an admin). To create one for testing:
1. Sign up normally through the app with an email like `admin@aquahub.com`.
2. Go to the Firebase console → **Firestore Database** → open the `users` collection → find that user's document.
3. Change its `role` field from `customer` to `admin`, then save.
4. Log out and back in on the app — you'll now land on the WASAC Admin dashboard instead of the customer Home screen.

### Adding a test bill
Bills are pulled from a `bills` collection in Firestore, or created directly from the Admin app (Customers → pick a customer → issue a bill). To add one manually instead:
1. Firebase console → Firestore Database → **Start collection** → name it `bills`.
2. Add a document with these fields:
   - `userId` (string) — copy this from the customer's document in the `users` collection (its ID)
   - `period` (string) — e.g. `"July 2026"`
   - `amountDue` (number) — e.g. `8500`
   - `amountPaid` (number) — e.g. `0`
   - `status` (string) — `"Unpaid"` or `"Paid"`
   - `dueDate` (string) — e.g. `"2026-08-05"`
   - `createdAt` — use the Firestore "timestamp" type, set to now

---

## Running the tests

```
npm test
```

Runs the Jest suite covering the app's small, pure helper functions and one UI component (see `README.md` → Testing).

---

## What's inside

```
App.js                          — entry point
src/
  firebase/
    config.js                   — your Firebase keys go here
    reportsService.js            — create/read/update leak reports
    billsService.js              — read/create customer bills
    usersService.js              — look up a customer's profile
  services/
    cloudinaryService.js         — your Cloudinary keys go here (report photo uploads)
  context/
    AuthContext.js               — handles sign up / log in / log out / password reset
    LanguageContext.js           — English/Kinyarwanda toggle, persisted on-device
  i18n/
    translations.js              — all customer-facing English/Kinyarwanda strings
  navigation/
    AppNavigator.js               — decides what screens to show (auth vs customer vs admin)
  screens/                       — every screen in the app
  components/                    — reusable pieces (buttons, inputs, cards, tab bar)
  theme/
    colors.js                    — all colors, shadows, spacing in one place
```

If you ever want to change the color scheme, it's all in `src/theme/colors.js` — change it there and it updates everywhere.

---

## Before a real public launch

The Firestore "test mode" you enabled allows anyone to read and write data, which is fine for building and demoing but not for production. Before real customers use this, ask a developer (or Claude!) to help you write proper **Firestore security rules** so customers can only see their own reports and bills, while admins can see everyone's. Cloudinary's unsigned upload preset is similarly open by design — fine for a student project, but worth tightening (e.g. adding upload restrictions) before a real public launch.
