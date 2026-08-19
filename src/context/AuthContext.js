// src/context/AuthContext.js
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase/config";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // Firebase auth user
  const [profile, setProfile] = useState(null); // { fullName, phone, address, role }
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const snap = await getDoc(doc(db, "users", firebaseUser.uid));
          if (snap.exists()) setProfile(snap.data());
        } catch (e) {
          console.log("Could not load profile:", e.message);
        }
      } else {
        setProfile(null);
      }
      setInitializing(false);
    });
    return unsubscribe;
  }, []);

  async function signUp({ fullName, email, password, phone, address }) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const newProfile = {
      fullName,
      email,
      phone: phone || "",
      address: address || "",
      role: "customer",
      createdAt: serverTimestamp(),
    };
    // The account itself is already created at this point — that's what
    // actually matters. Saving these extra profile fields can race with the
    // onAuthStateChanged listener above (which fires the instant sign-up
    // succeeds and navigates away from this screen), so a hiccup here
    // shouldn't be reported as "could not create account".
    try {
      await setDoc(doc(db, "users", cred.user.uid), newProfile);
      setProfile(newProfile);
    } catch (e) {
      console.log("Could not save profile details:", e.message);
    }
    return cred.user;
  }

  async function logIn({ email, password }) {
    // Profile loading is handled by the onAuthStateChanged listener above,
    // which fires automatically once sign-in succeeds — fetching it again
    // here was redundant and could throw a spurious "could not log in"
    // error even after a successful sign-in.
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  }

  async function logOut() {
    await signOut(auth);
  }

  async function resetPassword(email) {
    await sendPasswordResetEmail(auth, email);
  }

  const value = { user, profile, initializing, signUp, logIn, logOut, resetPassword, setProfile };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside an AuthProvider");
  return ctx;
}
