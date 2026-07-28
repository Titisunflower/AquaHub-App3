<p align="center">
  <img src="docs/preview/banner.svg" alt="AquaHub — Water services, made simple" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Expo-SDK%2051-000020?style=flat-square&logo=expo&logoColor=white" alt="Expo SDK 51" />
  <img src="https://img.shields.io/badge/React%20Native-0.74-61DAFB?style=flat-square&logo=react&logoColor=white" alt="React Native 0.74" />
  <img src="https://img.shields.io/badge/Firebase-Auth%20%26%20Firestore-FFCA28?style=flat-square&logo=firebase&logoColor=white" alt="Firebase" />
  <img src="https://img.shields.io/badge/Cloudinary-image%20uploads-3448C5?style=flat-square&logo=cloudinary&logoColor=white" alt="Cloudinary" />
  <img src="https://img.shields.io/badge/tests-Jest-C21325?style=flat-square&logo=jest&logoColor=white" alt="Jest" />
  <img src="https://img.shields.io/badge/i18n-English%20%2F%20Kinyarwanda-00DBA6?style=flat-square" alt="English / Kinyarwanda" />
</p>

<h3 align="center">🎓 Final Year Project — University of Kigali</h3>
<p align="center"><em>Designed, built, and documented by <strong>Henriette</strong></em></p>

---

## About

**AquaHub** is a mobile water-utility platform built for **WASAC** (Water and Sanitation Corporation) customers and staff in Rwanda. Customers can report water issues with a photo, track repairs in real time, and view their bills — while WASAC administrators manage incoming reports, update their status, and issue bills, all from the same app.

This project was designed end-to-end as my final year capstone: the product concept, the interface design (based on my own Figma design system), the full React Native/Expo build, the Firebase backend, and a bilingual English/Kinyarwanda customer experience so it's usable by the people it's actually built for.

## Preview

<p align="center">
  <img src="docs/preview/app-showcase.svg" alt="AquaHub screens: Welcome, Customer Dashboard, Report an Issue, Admin Dashboard" width="100%" />
</p>

## Features

**Customer**
- 📝 Report a water issue with a title, location, description, and photo (camera or gallery)
- 📍 Track a report's live status through Pending → In Progress → Resolved
- 🧾 View bills and payment history
- 🔔 Notifications when WASAC updates a report
- 🌍 Full English / Kinyarwanda language toggle, saved on-device
- 🔐 Email/password sign-up, login, and password reset

**WASAC Admin**
- 📊 Dashboard with report analytics (totals, resolution rate, status breakdown)
- 👥 Customer directory, derived automatically from submitted reports
- ☎️ One-tap call/email a customer directly from a report
- ✅ Update a report's status and leave a note for the customer
- 💵 Issue a bill to any customer
- ⚙️ Manage their own admin profile

## Tech stack

| Layer | Technology |
|---|---|
| App framework | React Native + Expo (SDK 51) |
| Navigation | React Navigation (native-stack + bottom-tabs) |
| Animations | React Native Reanimated |
| Backend / database | Firebase (Authentication + Firestore) |
| Photo storage | Cloudinary (unsigned upload) |
| Language | Custom React Context + on-device persistence (AsyncStorage) |
| Testing | Jest + jest-expo + React Native Testing Library |

## Architecture at a glance

```
Customer app  ──┐
                ├──►  Firebase Auth  (accounts, roles)
Admin app     ──┘        │
                          ▼
                    Firestore  (users · reports · bills)
                          │
                          ▼
                    Cloudinary  (report photos)
```

A single codebase serves both roles — `AppNavigator` reads the logged-in user's `role` field from Firestore and routes them into either the customer tab flow or the admin tab flow.

## Getting started

You don't need to know how to code to run this. You'll need [Node.js](https://nodejs.org) (LTS), the free **Expo Go** app on your phone, a free [Firebase](https://console.firebase.google.com) account, and a free [Cloudinary](https://cloudinary.com) account.

```bash
npm install
```

Then wire up your own backend keys:

1. **Firebase** — create a project at the Firebase console, register a Web app, and paste the resulting config into `src/firebase/config.js`. Enable **Authentication → Email/Password** and **Firestore Database** (test mode).
2. **Cloudinary** — sign up free, create an **unsigned** upload preset, and paste your cloud name + preset into `src/services/cloudinaryService.js`.

Run it:

```bash
npx expo start
```

Scan the QR code with **Expo Go** on your phone, or press `w` to preview in a browser.

To make a WASAC admin account: sign up normally in the app, then in the Firestore console change that user's `role` field from `customer` to `admin`.

Full step-by-step setup (including adding a test bill) is in [`SETUP.md`](SETUP.md).

## Testing

```bash
npm test
```

Unit and component tests cover the app's core logic — report sorting, date formatting, report-form validation, and status display — using Jest and React Native Testing Library.

## Project structure

```
App.js                           entry point
src/
  firebase/                      Firestore reads/writes (reports, bills, users)
  services/                      Cloudinary photo uploads
  context/                       Auth state + language/i18n state
  i18n/                          English / Kinyarwanda translation dictionary
  navigation/                    Customer vs. admin routing
  screens/                       Every screen in the app
  components/                    Shared UI (buttons, inputs, cards, tab bar)
  theme/                         Colors, spacing, typography — one source of truth
  utils/                         Small, unit-tested helper functions
```

## Design

The interface follows a flat, dark navy/mint design system I designed myself in Figma before building it — no gradients, no glassmorphism, just clean surfaces and one confident accent color (`#00DBA6`) used consistently for every primary action across both the customer and admin experience.

## Roadmap

- [ ] User acceptance testing with real WASAC customers
- [ ] Native-speaker review pass on the Kinyarwanda translations
- [ ] Firestore security rules for production (currently test mode)

## License

This is an academic final year project, shared for evaluation and portfolio purposes.
