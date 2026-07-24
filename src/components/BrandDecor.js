// src/components/BrandDecor.js
// Small brand flourishes reused across dark screens: the outlined logo mark
// (top-left) and the blue-circle + mint-dot flourish (top-right).
import React from "react";
import { View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";

export function LogoMark({ size = 44 }) {
  return (
    <View style={[styles.logo, { width: size, height: size, borderRadius: size * 0.32 }]}>
      <Ionicons name="water-outline" size={size * 0.52} color={colors.white} />
    </View>
  );
}

export function BrandDots() {
  return (
    <View style={styles.dotsWrap} pointerEvents="none">
      <View style={styles.circle} />
      <View style={styles.dot} />
    </View>
  );
}

const styles = StyleSheet.create({
  logo: {
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  dotsWrap: { flexDirection: "row", alignItems: "flex-end", gap: 6 },
  circle: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.blue },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.mint, marginBottom: 2 },
});
