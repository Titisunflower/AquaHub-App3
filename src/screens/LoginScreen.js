// src/screens/LoginScreen.js
import React, { useState } from "react";
import { Text, Alert } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import InputField from "../components/InputField";
import Button from "../components/Button";
import AuthShell from "../components/AuthShell";
import { useAuth } from "../context/AuthContext";
import { colors, fonts } from "../theme/colors";

export default function LoginScreen({ navigation }) {
  const { logIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert("Missing information", "Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      await logIn({ email: email.trim(), password });
    } catch (error) {
      Alert.alert("Could not log in", friendlyAuthError(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Hello,"
      title="Welcome back!"
      subtitle="Please fill in the form to sign in and continue."
      onBack={() => navigation.goBack()}
      onLogoPress={() => navigation.navigate("Welcome")}
    >
      <InputField
        label="Email"
        placeholder="you@example.com"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <InputField
        label="Password"
        placeholder="Your password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Button title="Login" onPress={handleLogin} loading={loading} style={{ marginTop: 12 }} />

      <Animated.View entering={FadeInDown.delay(280).duration(400)}>
        <Text
          style={{ textAlign: "center", marginTop: 22, color: colors.mint, fontFamily: fonts.bold, fontSize: 13.5 }}
          onPress={() => navigation.navigate("ForgotPassword")}
        >
          Forgot password?
        </Text>

        <Text style={{ textAlign: "center", marginTop: 26, color: colors.muted, fontFamily: fonts.medium }}>
          Don't have an account?{" "}
          <Text style={{ color: colors.mint, fontFamily: fonts.extrabold }} onPress={() => navigation.navigate("SignUp")}>
            Setup your account.
          </Text>
        </Text>
      </Animated.View>
    </AuthShell>
  );
}

function friendlyAuthError(error) {
  const code = error?.code || "";
  if (code.includes("user-not-found") || code.includes("wrong-password") || code.includes("invalid-credential")) {
    return "Email or password is incorrect.";
  }
  if (code.includes("invalid-email")) return "Please enter a valid email address.";
  if (code.includes("network-request-failed")) return "Check your internet connection and try again.";
  return "Something went wrong. Please try again.";
}
