// src/components/ReportCard.js
import React from "react";
import { View, Text, StyleSheet, Image, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { colors, radius, fonts } from "../theme/colors";
import StatusPill from "./StatusPill";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ReportCard({ report, onPress, index = 0 }) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      entering={FadeInDown.delay(index * 70).duration(420).springify().damping(16)}
      style={[styles.card, animatedStyle]}
      onPress={onPress}
      onPressIn={() => (scale.value = withSpring(0.98, { damping: 18, stiffness: 300 }))}
      onPressOut={() => (scale.value = withSpring(1, { damping: 14, stiffness: 220 }))}
    >
      {report.photoUrl ? (
        <Image source={{ uri: report.photoUrl }} style={styles.thumb} />
      ) : (
        <View style={[styles.thumb, styles.thumbPlaceholder]}>
          <Ionicons name="water" size={22} color={colors.mint} />
        </View>
      )}
      <View style={{ flex: 1, marginLeft: 14 }}>
        <Text style={styles.title} numberOfLines={1}>{report.title}</Text>
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={12} color={colors.muted} />
          <Text style={styles.subtitle} numberOfLines={1}>{report.location}</Text>
        </View>
        <Text style={styles.date}>{report.createdAtLabel}</Text>
      </View>
      <StatusPill status={report.status} size="sm" />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: { width: 58, height: 58, borderRadius: radius.md, backgroundColor: colors.surfaceAlt },
  thumbPlaceholder: { alignItems: "center", justifyContent: "center" },
  title: { fontSize: 15, fontFamily: fonts.bold, color: colors.text },
  metaRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  subtitle: { fontSize: 12.5, fontFamily: fonts.medium, color: colors.muted, marginLeft: 4 },
  date: { fontSize: 11, fontFamily: fonts.medium, color: colors.mutedLight, marginTop: 4 },
});
