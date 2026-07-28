// src/screens/ForgotPasswordScreen.js
import React, { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import InputField from "../components/InputField";
import Button from "../components/Button";
import AuthShell from "../components/AuthShell";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { colors, radius, fonts } from "../theme/colors";

export default function ForgotPasswordScreen({ navigation }) {
  const { resetPassword } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleReset() {
    if (!email) {
      Alert.alert(t("forgot.missingEmailTitle"), t("forgot.missingEmailMessage"));
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (error) {
      const code = error?.code || "";
      const message = code.includes("user-not-found")
        ? t("forgot.errorUserNotFound")
        : code.includes("invalid-email")
        ? t("forgot.errorInvalidEmail")
        : t("forgot.errorGeneric");
      Alert.alert(t("forgot.errorTitle"), message);
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <AuthShell eyebrow={t("forgot.checkEyebrow")} title={t("forgot.checkTitle")} onBack={() => navigation.goBack()} onLogoPress={() => navigation.navigate("Welcome")}>
        <View style={styles.confirmWrap}>
          <Animated.View entering={ZoomIn.duration(500).springify().damping(12)} style={styles.successCircle}>
            <Ionicons name="checkmark" size={36} color={colors.navy} />
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(150).duration(400)}>
            <Text style={styles.confirmText}>
              {t("forgot.confirmText").split(email)[0]}
              <Text style={{ fontFamily: fonts.bold, color: colors.white }}>{email}</Text>
              {t("forgot.confirmText").split(email)[1]}
            </Text>
            <Button title={t("forgot.backToLogin")} onPress={() => navigation.navigate("Login")} style={{ marginTop: 24 }} />
          </Animated.View>
        </View>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow={t("forgot.eyebrow")}
      title={t("forgot.title")}
      subtitle={t("forgot.subtitle")}
      onBack={() => navigation.goBack()}
      onLogoPress={() => navigation.navigate("Welcome")}
    >
      <InputField label={t("forgot.emailLabel")} placeholder={t("forgot.emailPlaceholder")} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Button title={t("forgot.sendButton")} onPress={handleReset} loading={loading} style={{ marginTop: 12 }} />
      <Text style={{ textAlign: "center", marginTop: 26, color: colors.muted, fontFamily: fonts.medium }}>
        {t("forgot.rememberedIt")}{" "}
        <Text style={{ color: colors.mint, fontFamily: fonts.extrabold }} onPress={() => navigation.navigate("Login")}>
          {t("forgot.logIn")}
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
