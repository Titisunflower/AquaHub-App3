// src/components/StatusPill.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, radius, fonts } from "../theme/colors";

export function statusColor(status) {
  if (status === "Resolved") return colors.statusResolved;
  if (status === "In Progress") return colors.statusInProgress;
  return colors.statusPending;
}

export default function StatusPill({ status, size = "md" }) {
  const tint = statusColor(status);
  const isSm = size === "sm";
  return (
    <View style={[styles.pill, { backgroundColor: tint + "26" }, isSm && styles.pillSm]}>
      <View style={[styles.dot, { backgroundColor: tint }]} />
      <Text style={[styles.text, { color: tint }, isSm && styles.textSm]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    alignSelf: "flex-start",
  },
  pillSm: { paddingHorizontal: 9, paddingVertical: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  text: { fontSize: 12, fontFamily: fonts.bold },
  textSm: { fontSize: 10.5 },
});
