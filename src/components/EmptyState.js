// src/components/EmptyState.js
import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { colors, radius, fonts } from "../theme/colors";

export default function EmptyState({ icon = "document-text-outline", title, subtitle }) {
  const float = useSharedValue(0);

  useEffect(() => {
    float.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, []);

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));

  return (
    <Animated.View entering={FadeIn.duration(400)} style={styles.wrap}>
      <Animated.View style={[styles.iconCircle, iconStyle]}>
        <Ionicons name={icon} size={32} color={colors.mint} />
      </Animated.View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", justifyContent: "center", paddingTop: 60, paddingHorizontal: 30 },
  iconCircle: {
    width: 72, height: 72, borderRadius: radius.xl, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center", marginBottom: 18,
  },
  title: { fontSize: 16, fontFamily: fonts.bold, color: colors.text, textAlign: "center" },
  subtitle: { fontSize: 13, fontFamily: fonts.medium, color: colors.muted, textAlign: "center", marginTop: 8, lineHeight: 19 },
});
