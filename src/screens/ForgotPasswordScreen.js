// src/screens/ForgotPasswordScreen.js
import React, { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import InputField from "../components/InputField";
import Button from "../components/Button";
import AuthShell from "../components/AuthShell";
import { useAuth } from "../context/AuthContext";
import { colors, radius, fonts } from "../theme/colors";

export default function ForgotPasswordScreen({ navigation }) {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleReset() {
    if (!email) {
      Alert.alert("Missing email", "Please enter the email address you signed up with.");
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (error) {
      const code = error?.code || "";
      const message = code.includes("user-not-found")
        ? "No account found with that email."
        : code.includes("invalid-email")
        ? "Please enter a valid email address."
        : "Something went wrong. Please try again.";
      Alert.alert("Could not send reset email", message);
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <AuthShell eyebrow="Check your" title="email" onBack={() => navigation.goBack()} onLogoPress={() => navigation.navigate("Welcome")}>
        <View style={styles.confirmWrap}>
          <Animated.View entering={ZoomIn.duration(500).springify().damping(12)} style={styles.successCircle}>
            <Ionicons name="checkmark" size={36} color={colors.navy} />
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(150).duration(400)}>
            <Text style={styles.confirmText}>
              We've sent a password reset link to{" "}
              <Text style={{ fontFamily: fonts.bold, color: colors.white }}>{email}</Text>. Follow the link to choose a new password.
            </Text>
            <Button title="Back to log in" onPress={() => navigation.navigate("Login")} style={{ marginTop: 24 }} />
          </Animated.View>
        </View>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Reset"
      title="your password"
      subtitle="We'll help you get back into your account quickly."
      onBack={() => navigation.goBack()}
      onLogoPress={() => navigation.navigate("Welcome")}
    >
      <InputField label="Email" placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Button title="Send reset link" onPress={handleReset} loading={loading} style={{ marginTop: 12 }} />
      <Text style={{ textAlign: "center", marginTop: 26, color: colors.muted, fontFamily: fonts.medium }}>
        Remembered it?{" "}
        <Text style={{ color: colors.mint, fontFamily: fonts.extrabold }} onPress={() => navigation.navigate("Login")}>
          Log in
        </Text>
      </Text>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  confirmWrap: { alignItems: "center", paddingTop: 20 },
  successCircle: {
    width: 80, height: 80, borderRadius: radius.xxl, backgroundColor: colors.mint,
    alignItems: "center", justifyContent: "center", marginBottom: 24,
  },
  confirmText: { fontSize: 14, fontFamily: fonts.medium, color: colors.muted, lineHeight: 21, textAlign: "center" },
});
