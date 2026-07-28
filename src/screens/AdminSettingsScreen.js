// src/screens/AdminSettingsScreen.js
import React, { useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Alert } from "react-native";
import { doc, updateDoc } from "firebase/firestore";
import Animated, { FadeIn, FadeInDown, ZoomIn } from "react-native-reanimated";
import InputField from "../components/InputField";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/config";
import { colors, fonts, radius } from "../theme/colors";

export default function AdminSettingsScreen() {
  const { user, profile, setProfile, logOut } = useAuth();
  const [fullName, setFullName] = useState(profile?.fullName || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await updateDoc(doc(db, "users", user.uid), { fullName, phone });
      setProfile({ ...profile, fullName, phone });
      Alert.alert("Saved", "Your admin profile has been updated.");
    } catch (error) {
      Alert.alert("Could not save", error.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: logOut },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(400)} style={{ alignItems: "center" }}>
          <Animated.View entering={ZoomIn.delay(100).duration(500).springify().damping(14)} style={styles.avatar}>
            <Text style={styles.avatarText}>{(fullName || "A").charAt(0).toUpperCase()}</Text>
          </Animated.View>
          <Text style={styles.name}>{fullName || "WASAC admin"}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>Administrator</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.card}>
          <Text style={styles.sectionLabel}>Admin details</Text>
          <InputField label="Full name" value={fullName} onChangeText={setFullName} />
          <InputField label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

          <Button title="Save changes" variant="mint" onPress={handleSave} loading={saving} style={{ marginTop: 6 }} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(280).duration(400)} style={styles.card}>
          <Text style={styles.sectionLabel}>About</Text>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>App version</Text>
            <Text style={styles.aboutValue}>1.0.0</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>Backend</Text>
            <Text style={styles.aboutValue}>Firebase + Cloudinary</Text>
          </View>
        </Animated.View>

        <Button title="Log out" variant="outline" showArrow={false} icon="log-out-outline" onPress={handleLogout} style={{ marginTop: 4 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, paddingBottom: 130 },
  avatar: {
    width: 84, height: 84, borderRadius: 42, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center", marginTop: 8, marginBottom: 14,
    borderWidth: 1.5, borderColor: colors.border,
  },
  avatarText: { color: colors.mint, fontSize: 32, fontFamily: fonts.extrabold },
  name: { color: colors.white, fontSize: 17, fontFamily: fonts.extrabold, textAlign: "center" },
  email: { color: colors.muted, fontSize: 12.5, fontFamily: fonts.medium, textAlign: "center", marginTop: 4 },
  roleBadge: {
    backgroundColor: colors.mint + "22", borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6,
    marginTop: 10, marginBottom: 26,
  },
  roleBadgeText: { color: colors.mint, fontSize: 11.5, fontFamily: fonts.bold },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg, padding: 20, borderWidth: 1, borderColor: colors.border,
    marginBottom: 16,
  },
  sectionLabel: { fontSize: 12.5, fontFamily: fonts.bold, color: colors.mint, marginBottom: 18, textTransform: "uppercase", letterSpacing: 0.4 },
  aboutRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border,
  },
  aboutLabel: { fontSize: 13, fontFamily: fonts.medium, color: colors.muted },
  aboutValue: { fontSize: 13, fontFamily: fonts.bold, color: colors.white },
});
