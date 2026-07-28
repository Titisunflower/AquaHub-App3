// src/screens/LoginScreen.js
import React, { useState } from "react";
import { Text, Alert } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import InputField from "../components/InputField";
import Button from "../components/Button";
import AuthShell from "../components/AuthShell";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { colors, fonts } from "../theme/colors";

export default function LoginScreen({ navigation }) {
  const { logIn } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert(t("login.missingInfoTitle"), t("login.missingInfoMessage"));
      return;
    }
    setLoading(true);
    try {
      await logIn({ email: email.trim(), password });
    } catch (error) {
      Alert.alert(t("login.errorTitle"), friendlyAuthError(error, t));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow={t("login.eyebrow")}
      title={t("login.title")}
      subtitle={t("login.subtitle")}
      onBack={() => navigation.goBack()}
      onLogoPress={() => navigation.navigate("Welcome")}
    >
      <InputField
        label={t("login.emailLabel")}
        placeholder={t("login.emailPlaceholder")}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <InputField
        label={t("login.passwordLabel")}
        placeholder={t("login.passwordPlaceholder")}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Button title={t("login.button")} onPress={handleLogin} loading={loading} style={{ marginTop: 12 }} />

      <Animated.View entering={FadeInDown.delay(280).duration(400)}>
        <Text
          style={{ textAlign: "center", marginTop: 22, color: colors.mint, fontFamily: fonts.bold, fontSize: 13.5 }}
          onPress={() => navigation.navigate("ForgotPassword")}
        >
          {t("login.forgotPassword")}
        </Text>

        <Text style={{ textAlign: "center", marginTop: 26, color: colors.muted, fontFamily: fonts.medium }}>
          {t("login.noAccount")}{" "}
          <Text style={{ color: colors.mint, fontFamily: fonts.extrabold }} onPress={() => navigation.navigate("SignUp")}>
            {t("login.setupAccount")}
          </Text>
        </Text>
      </Animated.View>
    </AuthShell>
  );
}

function friendlyAuthError(error, t) {
  const code = error?.code || "";
  if (code.includes("user-not-found") || code.includes("wrong-password") || code.includes("invalid-credential")) {
    return t("login.errorWrongCredentials");
  }
  if (code.includes("invalid-email")) return t("login.errorInvalidEmail");
  if (code.includes("network-request-failed")) return t("login.errorNetwork");
  return t("login.errorGeneric");
}
