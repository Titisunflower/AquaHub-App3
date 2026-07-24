// src/components/InputField.js
import React, { useState } from "react";
import { View, TextInput, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolateColor,
} from "react-native-reanimated";
import { colors, fonts } from "../theme/colors";

export default function InputField({
  label,
  error,
  icon,
  style,
  secureTextEntry,
  onFocus,
  onBlur,
  ...props
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [reveal, setReveal] = useState(false);
  const focus = useSharedValue(0);

  const animatedLineStyle = useAnimatedStyle(() => ({
    borderBottomColor: interpolateColor(focus.value, [0, 1], [colors.border, colors.mint]),
  }));

  const isPassword = !!secureTextEntry;

  return (
    <View style={[styles.wrapper, style]}>
      {label ? <Text style={[styles.label, isFocused && styles.labelFocused]}>{label}</Text> : null}
      <Animated.View style={[styles.inputRow, animatedLineStyle, error && styles.inputError]}>
        <TextInput
          placeholderTextColor={colors.mutedLight}
          style={styles.input}
          secureTextEntry={isPassword && !reveal}
          onFocus={(e) => {
            setIsFocused(true);
            focus.value = withTiming(1, { duration: 180 });
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            focus.value = withTiming(0, { duration: 180 });
            onBlur?.(e);
          }}
          {...props}
        />
        {isPassword ? (
          <TouchableOpacity onPress={() => setReveal((r) => !r)} hitSlop={10}>
            <Ionicons name={reveal ? "eye-off-outline" : "eye-outline"} size={19} color={colors.muted} />
          </TouchableOpacity>
        ) : icon ? (
          <Ionicons name={icon} size={19} color={colors.muted} />
        ) : null}
      </Animated.View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 22 },
  label: { fontSize: 12.5, fontFamily: fonts.bold, color: colors.mint, marginBottom: 10, letterSpacing: 0.2 },
  labelFocused: { color: colors.mint },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1.5,
    paddingBottom: 10,
  },
  inputError: { borderBottomColor: colors.danger },
  input: {
    flex: 1,
    fontSize: 15.5,
    fontFamily: fonts.semibold,
    color: colors.text,
    padding: 0,
  },
  errorText: { color: colors.danger, fontSize: 12, fontFamily: fonts.medium, marginTop: 6 },
});
