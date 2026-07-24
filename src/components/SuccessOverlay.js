// src/components/SuccessOverlay.js
// Full-screen animated confirmation overlay shown after a report is submitted,
// a status is updated, etc. Replaces plain Alert popups with something nicer.
import React from "react";
import { View, Text, StyleSheet, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, ZoomIn, FadeInUp } from "react-native-reanimated";
import Button from "./Button";
import { colors, radius, fonts } from "../theme/colors";

export default function SuccessOverlay({ visible, title, message, buttonLabel = "Done", onDone }) {
  if (!visible) return null;
  return (
    <Modal transparent visible={visible} animationType="none">
      <Animated.View entering={FadeIn.duration(250)} style={styles.backdrop}>
        <Animated.View entering={ZoomIn.duration(450).springify().damping(14)} style={styles.card}>
          <View style={styles.iconCircle}>
            <Ionicons name="checkmark" size={38} color={colors.navy} />
          </View>
          <Animated.View entering={FadeInUp.delay(150).duration(350)}>
            <Text style={styles.title}>{title}</Text>
            {message ? <Text style={styles.message}>{message}</Text> : null}
            <Button title={buttonLabel} variant="mint" onPress={onDone} style={{ marginTop: 22, width: "100%" }} />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(2,10,22,0.72)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  card: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 26,
    paddingVertical: 30,
    alignItems: "center",
  },
  iconCircle: {
    width: 76, height: 76, borderRadius: radius.xxl, backgroundColor: colors.mint,
    alignItems: "center", justifyContent: "center", marginBottom: 20,
  },
  title: { fontSize: 19, fontFamily: fonts.extrabold, color: colors.white, textAlign: "center" },
  message: { fontSize: 13.5, fontFamily: fonts.medium, color: colors.muted, textAlign: "center", marginTop: 8, lineHeight: 19 },
});
