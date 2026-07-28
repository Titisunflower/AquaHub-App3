// src/components/LanguageToggle.js
// EN / RW segmented pill. Customer-facing only.
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useLanguage } from "../context/LanguageContext";
import { colors, fonts, radius } from "../theme/colors";

const OPTIONS = [
  { code: "en", label: "EN" },
  { code: "rw", label: "RW" },
];

export default function LanguageToggle({ style }) {
  const { language, setLanguage } = useLanguage();

  return (
    <View style={[styles.track, style]}>
      {OPTIONS.map((opt) => {
        const active = language === opt.code;
        return (
          <TouchableOpacity
            key={opt.code}
            style={[styles.segment, active && styles.segmentActive]}
            onPress={() => setLanguage(opt.code)}
            activeOpacity={0.8}
          >
            <Text style={[styles.label, active && styles.labelActive]}>{opt.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    padding: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segment: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  segmentActive: {
    backgroundColor: colors.mint,
  },
  label: {
    fontSize: 12,
    fontFamily: fonts.bold,
    color: colors.muted,
  },
  labelActive: {
    color: colors.navy,
  },
});
