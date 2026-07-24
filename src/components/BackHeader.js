// src/components/BackHeader.js
import React from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { colors, fonts } from "../theme/colors";

export default function BackHeader({ title, subtitle, onBack }) {
  return (
    <Animated.View entering={FadeInDown.duration(400)} style={styles.wrap}>
      <TouchableOpacity style={styles.backButton} onPress={onBack} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={18} color={colors.white} />
      </TouchableOpacity>
      <View style={styles.titleWrap}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 22 },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  titleWrap: { gap: 5 },
  title: { fontSize: 25, fontFamily: fonts.extrabold, color: colors.text },
  subtitle: { fontSize: 13.5, fontFamily: fonts.medium, lineHeight: 19, color: colors.muted },
});
