// src/screens/ProfileScreen.js
import React, { useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { doc, updateDoc } from "firebase/firestore";
import Animated, { FadeIn, FadeInDown, ZoomIn } from "react-native-reanimated";
import InputField from "../components/InputField";
import Button from "../components/Button";
import LanguageToggle from "../components/LanguageToggle";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { db } from "../firebase/config";
import { colors, fonts, radius } from "../theme/colors";

export default function ProfileScreen({ navigation, route }) {
  const showBack = route?.name === "Profile";
  const { user, profile, setProfile, logOut } = useAuth();
  const { t } = useLanguage();
  const [fullName, setFullName] = useState(profile?.fullName || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [address, setAddress] = useState(profile?.address || "");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await updateDoc(doc(db, "users", user.uid), { fullName, phone, address });
      setProfile({ ...profile, fullName, phone, address });
      Alert.alert(t("profile.savedTitle"), t("profile.savedMessage"));
    } catch (error) {
      Alert.alert(t("profile.saveErrorTitle"), error.message || t("signup.errorGeneric"));
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    Alert.alert(t("profile.logOutConfirmTitle"), t("profile.logOutConfirmMessage"), [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("profile.logOutButton"), style: "destructive", onPress: logOut },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {showBack ? (
          <Animated.View entering={FadeIn.duration(400)} style={styles.headerRow}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
              <Ionicons name="arrow-back" size={18} color={colors.white} />
            </TouchableOpacity>
          </Animated.View>
        ) : null}

        <Animated.View entering={FadeIn.duration(400)} style={{ alignItems: "center" }}>
          <Animated.View entering={ZoomIn.delay(100).duration(500).springify().damping(14)} style={styles.avatar}>
            <Text style={styles.avatarText}>{(fullName || "U").charAt(0).toUpperCase()}</Text>
          </Animated.View>
          <Text style={styles.name}>{fullName || t("profile.customerFallback")}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(160).duration(400)} style={styles.languageRow}>
          <Text style={styles.languageLabel}>{t("profile.language")}</Text>
          <LanguageToggle />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.card}>
          <Text style={styles.sectionLabel}>{t("profile.sectionLabel")}</Text>
          <InputField label={t("profile.fullNameLabel")} value={fullName} onChangeText={setFullName} />
          <InputField label={t("profile.phoneLabel")} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <InputField label={t("profile.addressLabel")} value={address} onChangeText={setAddress} />

          <Button title={t("profile.saveButton")} variant="mint" onPress={handleSave} loading={saving} style={{ marginTop: 6 }} />
          <Button title={t("profile.logOutButton")} variant="outline" showArrow={false} icon="log-out-outline" onPress={handleLogout} style={{ marginTop: 12 }} />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, paddingBottom: 130 },
  headerRow: { marginBottom: 8 },
  backButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center",
  },
  avatar: {
    width: 84, height: 84, borderRadius: 42, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center", marginTop: 8, marginBottom: 14,
    borderWidth: 1.5, borderColor: colors.border,
  },
  avatarText: { color: colors.mint, fontSize: 32, fontFamily: fonts.extrabold },
  name: { color: colors.white, fontSize: 17, fontFamily: fonts.extrabold, textAlign: "center" },
  email: { color: colors.muted, fontSize: 12.5, fontFamily: fonts.medium, textAlign: "center", marginTop: 4, marginBottom: 26 },
  languageRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.surface,
    borderRadius: radius.lg, padding: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 16,
  },
  languageLabel: { fontSize: 13.5, fontFamily: fonts.bold, color: colors.white },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 20, borderWidth: 1, borderColor: colors.border },
  sectionLabel: { fontSize: 12.5, fontFamily: fonts.bold, color: colors.mint, marginBottom: 18, textTransform: "uppercase", letterSpacing: 0.4 },
});
