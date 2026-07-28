// src/screens/WelcomeScreen.js
import React from "react";
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown, FadeInUp, ZoomIn } from "react-native-reanimated";
import { LogoMark, BrandDots } from "../components/BrandDecor";
import Button from "../components/Button";
import LanguageToggle from "../components/LanguageToggle";
import { useLanguage } from "../context/LanguageContext";
import { colors, fonts, radius } from "../theme/colors";

export default function WelcomeScreen({ navigation }) {
  const { t } = useLanguage();
  const FEATURES = [
    { icon: "camera-outline", label: t("welcome.featureReport") },
    { icon: "pulse-outline", label: t("welcome.featureTrack") },
    { icon: "receipt-outline", label: t("welcome.featurePayBills") },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(450)} style={styles.topRow}>
          <LogoMark />
          <View style={styles.topRowRight}>
            <LanguageToggle />
            <BrandDots />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(450)}>
          <Text style={styles.eyebrow}>{t("welcome.brand")}</Text>
          <Text style={styles.headline}>{t("welcome.headline")}</Text>
          <Text style={styles.subtext}>{t("welcome.subtext")}</Text>
        </Animated.View>

        <Animated.View entering={ZoomIn.delay(220).duration(500).springify().damping(16)} style={styles.illoWrap}>
          <View style={styles.illoCircle}>
            <Ionicons name="water" size={54} color={colors.mint} />
          </View>
        </Animated.View>

        <View style={styles.featureRow}>
          {FEATURES.map((feature, i) => (
            <Animated.View key={feature.label} entering={FadeInUp.delay(360 + i * 90).duration(400)} style={styles.featureCard}>
              <Ionicons name={feature.icon} size={19} color={colors.mint} />
              <Text style={styles.featureLabel}>{feature.label}</Text>
            </Animated.View>
          ))}
        </View>

        <Animated.View entering={FadeInDown.delay(560).duration(450)} style={styles.bottomSection}>
          <Button title={t("welcome.createAccount")} variant="mint" onPress={() => navigation.navigate("SignUp")} style={styles.button} />
          <Button title={t("welcome.signIn")} variant="outline" showArrow={false} onPress={() => navigation.navigate("Login")} style={styles.button} />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 28, justifyContent: "center" },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 36 },
  topRowRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  eyebrow: { fontSize: 13, fontFamily: fonts.bold, color: colors.mint, letterSpacing: 1.5, textTransform: "uppercase" },
  headline: { fontSize: 30, fontFamily: fonts.extrabold, color: colors.white, marginTop: 10, lineHeight: 38 },
  subtext: { fontSize: 14, fontFamily: fonts.medium, color: colors.muted, marginTop: 14, lineHeight: 21, maxWidth: 300 },
  illoWrap: { alignItems: "center", marginVertical: 32 },
  illoCircle: {
    width: 148, height: 148, borderRadius: 74, backgroundColor: colors.surface,
    alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: colors.border,
  },
  featureRow: { flexDirection: "row", justifyContent: "center", marginBottom: 36 },
  featureCard: {
    alignItems: "center", justifyContent: "center", backgroundColor: colors.surface,
    borderRadius: radius.lg, paddingVertical: 16, paddingHorizontal: 10, marginHorizontal: 6, width: 96,
    borderWidth: 1, borderColor: colors.border, gap: 8,
  },
  featureLabel: { fontSize: 11.5, fontFamily: fonts.bold, color: colors.white },
  bottomSection: { alignItems: "center" },
  button: { width: "100%", marginBottom: 12 },
});
