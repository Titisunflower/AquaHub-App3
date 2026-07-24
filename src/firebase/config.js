// src/firebase/config.js
//
// STEP-BY-STEP: how to fill this in (see the README for the full guide)
// 1. Go to https://console.firebase.google.com and click "Add project".
// 2. Name it "AquaHub" (or anything you like) and finish the setup wizard.
// 3. Inside your new project, click the "</>" (Web) icon to register a web app.
// 4. Firebase will show you a code block with a "firebaseConfig" object.
//    Copy each value from there into the object below.
// 5. In the left sidebar, enable:
//      - Build > Authentication > Sign-in method > Email/Password (toggle ON)
//      - Build > Firestore Database > Create database (start in "test mode" for now)
//
// Note: Firebase Storage is NOT used here — since Feb 2026 it requires a paid
// Blaze plan (a credit card on file) even for free-tier usage. Report photos
// are instead uploaded via Cloudinary, which is free with no card required.
// See src/services/cloudinaryService.js for that setup.

import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence, getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

// PASTE YOUR OWN FIREBASE CONFIG VALUES HERE 👇
const firebaseConfig = {
  apiKey: "AIzaSyDnXPPOCuu9g4bDtosQg_N5_bQEOHubfbM",
  authDomain: "aquahub-ddd7a.firebaseapp.com",
  projectId: "aquahub-ddd7a",
  storageBucket: "aquahub-ddd7a.firebasestorage.app",
  messagingSenderId: "96904381104",
  appId: "1:96904381104:web:b404b2df6e058d5352f175",
  measurementId: "G-RZ4K4NQM58"
};

const app = initializeApp(firebaseConfig);

// Auth needs special persistence setup on React Native (not the web version)
let auth;
if (Platform.OS === "web") {
  auth = getAuth(app);
} else {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
}

const db = getFirestore(app);

export { app, auth, db };
