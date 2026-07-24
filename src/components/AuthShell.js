// src/components/AuthShell.js
// Flat, minimal dark auth screen shell — matches the product's Figma design:
// logo mark + brand dots up top, "Hello," / headline, then the form.
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, SafeAreaView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { LogoMark, BrandDots } from "./BrandDecor";
import { colors, fonts } from "../theme/colors";

export default function AuthShell({ eyebrow = "Hello,", title, subtitle, onBack, onLogoPress, children }) {
  return (
    <SafeAreaView style={styles.flex}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeIn.duration(400)} style={styles.topRow}>
            <View style={styles.topLeft}>
              {onBack ? (
                <TouchableOpacity style={styles.backButton} onPress={onBack} activeOpacity={0.7}>
                  <Ionicons name="arrow-back" size={17} color={colors.white} />
                </TouchableOpacity>
              ) : null}
              {onLogoPress ? (
                <TouchableOpacity onPress={onLogoPress} activeOpacity={0.7}>
                  <LogoMark />
                </TouchableOpacity>
              ) : (
                <LogoMark />
              )}
            </View>
            <BrandDots />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(120).duration(450)} style={styles.headlineWrap}>
            <Text style={styles.eyebrow}>{eyebrow}</Text>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(450)}>{children}</Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: 24, paddingTop: 20, paddingBottom: 40 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 40 },
  topLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  backButton: {
    width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center",
    backgroundColor: colors.surfaceAlt,
  },
  headlineWrap: { marginBottom: 32 },
  eyebrow: { fontSize: 24, fontFamily: fonts.extrabold, color: colors.mint, lineHeight: 30 },
  title: { fontSize: 24, fontFamily: fonts.extrabold, color: colors.white, lineHeight: 30 },
  subtitle: { fontSize: 13.5, fontFamily: fonts.medium, color: colors.muted, marginTop: 10, lineHeight: 20 },
});
