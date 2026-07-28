// src/screens/SignUpScreen.js
import React, { useState } from "react";
import { Text, Alert } from "react-native";
import InputField from "../components/InputField";
import Button from "../components/Button";
import AuthShell from "../components/AuthShell";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { colors, fonts } from "../theme/colors";

export default function SignUpScreen({ navigation }) {
  const { signUp } = useAuth();
  const { t } = useLanguage();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignUp() {
    if (!fullName || !email || !password) {
      Alert.alert(t("signup.missingInfoTitle"), t("signup.missingInfoMessage"));
      return;
    }
    if (password.length < 6) {
      Alert.alert(t("signup.weakPasswordTitle"), t("signup.weakPasswordMessage"));
      return;
    }
    setLoading(true);
    try {
      await signUp({ fullName, email: email.trim(), password, phone });
    } catch (error) {
      Alert.alert(t("signup.errorTitle"), friendlyAuthError(error, t));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow={t("signup.eyebrow")}
      title={t("signup.title")}
      subtitle={t("signup.subtitle")}
      onBack={() => navigation.goBack()}
      onLogoPress={() => navigation.navigate("Welcome")}
    >
      <InputField label={t("signup.fullNameLabel")} placeholder={t("signup.fullNamePlaceholder")} value={fullName} onChangeText={setFullName} />
      <InputField label={t("signup.phoneLabel")} placeholder={t("signup.phonePlaceholder")} keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <InputField label={t("signup.emailLabel")} placeholder={t("signup.emailPlaceholder")} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <InputField label={t("signup.passwordLabel")} placeholder={t("signup.passwordPlaceholder")} secureTextEntry value={password} onChangeText={setPassword} />

      <Button title={t("signup.button")} variant="mint" onPress={handleSignUp} loading={loading} style={{ marginTop: 12 }} />

      <Text style={{ textAlign: "center", marginTop: 26, color: colors.muted, fontFamily: fonts.medium }}>
        {t("signup.haveAccount")}{" "}
        <Text style={{ color: colors.mint, fontFamily: fonts.extrabold }} onPress={() => navigation.navigate("Login")}>
          {t("signup.logIn")}
        </Text>
      </Text>
    </AuthShell>
  );
}

function friendlyAuthError(error, t) {
  const code = error?.code || "";
  if (code.includes("email-already-in-use")) return t("signup.errorEmailInUse");
  if (code.includes("invalid-email")) return t("signup.errorInvalidEmail");
  if (code.includes("weak-password")) return t("signup.errorWeakPassword");
  if (code.includes("network-request-failed")) return t("signup.errorNetwork");
  return t("signup.errorGeneric");
}
