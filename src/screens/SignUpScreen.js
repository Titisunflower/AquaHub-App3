// src/screens/SignUpScreen.js
import React, { useState } from "react";
import { Text, Alert } from "react-native";
import InputField from "../components/InputField";
import Button from "../components/Button";
import AuthShell from "../components/AuthShell";
import { useAuth } from "../context/AuthContext";
import { colors, fonts } from "../theme/colors";

export default function SignUpScreen({ navigation }) {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignUp() {
    if (!fullName || !email || !password) {
      Alert.alert("Missing information", "Please fill in your name, email, and password.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Weak password", "Your password should be at least 6 characters long.");
      return;
    }
    setLoading(true);
    try {
      await signUp({ fullName, email: email.trim(), password, phone });
    } catch (error) {
      Alert.alert("Could not create account", friendlyAuthError(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Hello,"
      title="Create your account"
      subtitle="Join AquaHub to report issues and manage your account."
      onBack={() => navigation.goBack()}
      onLogoPress={() => navigation.navigate("Welcome")}
    >
      <InputField label="Full name" placeholder="Jane Uwimana" value={fullName} onChangeText={setFullName} />
      <InputField label="Phone number" placeholder="+250 7XX XXX XXX" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <InputField label="Email" placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <InputField label="Password" placeholder="At least 6 characters" secureTextEntry value={password} onChangeText={setPassword} />

      <Button title="Create account" variant="mint" onPress={handleSignUp} loading={loading} style={{ marginTop: 12 }} />

      <Text style={{ textAlign: "center", marginTop: 26, color: colors.muted, fontFamily: fonts.medium }}>
        Already have an account?{" "}
        <Text style={{ color: colors.mint, fontFamily: fonts.extrabold }} onPress={() => navigation.navigate("Login")}>
          Log in
        </Text>
      </Text>
    </AuthShell>
  );
}

function friendlyAuthError(error) {
  const code = error?.code || "";
  if (code.includes("email-already-in-use")) return "An account with this email already exists.";
  if (code.includes("invalid-email")) return "Please enter a valid email address.";
  if (code.includes("weak-password")) return "Please choose a stronger password.";
  if (code.includes("network-request-failed")) return "Check your internet connection and try again.";
  return "Something went wrong. Please try again.";
}
