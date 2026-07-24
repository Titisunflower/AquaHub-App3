// src/components/Button.js
import React from "react";
import { Text, StyleSheet, ActivityIndicator, Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import { colors, radius, shadow, fonts } from "../theme/colors";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// variant: "primary" (dark pill) | "mint" (bright CTA) | "outline" | "ghost"
export default function Button({ title, onPress, loading, variant = "primary", disabled, icon, showArrow, style }) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const isMint = variant === "mint";
  const isOutline = variant === "outline";
  const isGhost = variant === "ghost";
  const isBusy = disabled || loading;
  const arrow = showArrow ?? (variant === "primary" || variant === "mint");

  const textColor = isMint ? colors.navy : isOutline || isGhost ? colors.mint : colors.white;
  const iconWrapBg = isMint ? "rgba(7,32,60,0.16)" : "rgba(255,255,255,0.12)";

  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={isBusy}
      onPressIn={() => {
        scale.value = withSpring(0.97, { damping: 16, stiffness: 320 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 12, stiffness: 220 });
      }}
      style={[
        styles.base,
        arrow ? styles.basePadArrow : styles.basePadPlain,
        variant === "primary" && styles.primary,
        isMint && styles.mint,
        isOutline && styles.outline,
        isGhost && styles.ghost,
        isBusy && styles.disabled,
        animatedStyle,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={17} color={textColor} style={{ marginRight: 8 }} /> : null}
          <Text style={[styles.text, { color: textColor, textAlign: arrow ? "left" : "center" }]}>{title}</Text>
          {arrow ? (
            <View style={[styles.arrowWrap, { backgroundColor: iconWrapBg }]}>
              <Ionicons name="arrow-forward" size={16} color={textColor} />
            </View>
          ) : null}
        </>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 56,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  basePadArrow: { paddingLeft: 24, paddingRight: 8 },
  basePadPlain: { paddingHorizontal: 24 },
  primary: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.soft,
  },
  mint: {
    backgroundColor: colors.mint,
    ...shadow.glow,
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
  },
  ghost: {
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  disabled: { opacity: 0.5 },
  text: {
    fontSize: 15.5,
    fontFamily: fonts.bold,
    flex: 1,
  },
  arrowWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});
