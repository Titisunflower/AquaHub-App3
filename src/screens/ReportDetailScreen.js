// src/screens/ReportDetailScreen.js
import React from "react";
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown, FadeInRight } from "react-native-reanimated";
import { useLanguage } from "../context/LanguageContext";
import { colors, radius, fonts } from "../theme/colors";
import { formatDate } from "../utils/formatDate";

function getSteps(t) {
  return [
    { key: "Pending", icon: "time-outline", label: t("reportDetail.stepReported") },
    { key: "In Progress", icon: "construct-outline", label: t("reportDetail.stepInProgress") },
    { key: "Resolved", icon: "checkmark-done-outline", label: t("reportDetail.stepResolved") },
  ];
}

export default function ReportDetailScreen({ route, navigation }) {
  const { report } = route.params;
  const { t } = useLanguage();
  const STEPS = getSteps(t);
  const currentStepIndex = STEPS.findIndex((s) => s.key === report.status);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(350)} style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={18} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t("reportDetail.headerTitle")}</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          {report.photoUrl ? (
            <Image source={{ uri: report.photoUrl }} style={styles.photo} />
          ) : (
            <View style={[styles.photo, styles.photoPlaceholder]}>
              <Ionicons name="water" size={38} color={colors.mint} />
            </View>
          )}

          <Text style={styles.title}>{report.title}</Text>
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={13} color={colors.muted} />
            <Text style={styles.location}>{report.location}</Text>
          </View>
          <Text style={styles.date}>{t("reportDetail.reportedOn").replace("{date}", formatDate(report.createdAt))}</Text>
        </Animated.View>

        <View style={styles.timeline}>
          {STEPS.map((step, index) => {
            const isDone = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;
            return (
              <Animated.View key={step.key} entering={FadeInRight.delay(220 + index * 130).duration(400)} style={styles.timelineRow}>
                <View style={styles.timelineIconCol}>
                  <View style={[styles.dot, isDone && styles.dotActive]}>
                    <Ionicons name={isDone ? "checkmark" : step.icon} size={14} color={isDone ? colors.navy : colors.muted} />
                  </View>
                  {index < STEPS.length - 1 && <View style={[styles.line, index < currentStepIndex && styles.lineActive]} />}
                </View>
                <View style={{ paddingBottom: 26 }}>
                  <Text style={[styles.stepLabel, isDone && styles.stepLabelActive]}>{step.label}</Text>
                  {isCurrent && <Text style={styles.stepHint}>{t("reportDetail.currentStepHint")}</Text>}
                </View>
              </Animated.View>
            );
          })}
        </View>

        {report.description ? (
          <Animated.View entering={FadeInDown.delay(650).duration(400)} style={styles.descriptionBox}>
            <Text style={styles.boxLabel}>{t("reportDetail.description")}</Text>
            <Text style={styles.boxText}>{report.description}</Text>
          </Animated.View>
        ) : null}

        {report.adminNote ? (
          <Animated.View entering={FadeInDown.delay(720).duration(400)} style={styles.noteBox}>
            <View style={styles.noteHeader}>
              <Ionicons name="chatbubble-ellipses-outline" size={15} color={colors.mint} />
              <Text style={styles.noteLabel}>{t("reportDetail.updateFromWasac")}</Text>
            </View>
            <Text style={styles.boxText}>{report.adminNote}</Text>
          </Animated.View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 20, gap: 14 },
  backButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center",
  },
  headerTitle: { fontSize: 17, fontFamily: fonts.extrabold, color: colors.white },
  photo: { width: "100%", height: 200, borderRadius: radius.lg, backgroundColor: colors.surface },
  photoPlaceholder: { alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontFamily: fonts.extrabold, color: colors.white, marginTop: 18 },
  metaRow: { flexDirection: "row", alignItems: "center", marginTop: 6, gap: 4 },
  location: { fontSize: 13.5, fontFamily: fonts.medium, color: colors.muted },
  date: { fontSize: 12, fontFamily: fonts.medium, color: colors.mutedLight, marginTop: 4 },
  timeline: { marginTop: 26 },
  timelineRow: { flexDirection: "row" },
  timelineIconCol: { alignItems: "center", width: 36 },
  dot: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center",
  },
  dotActive: { backgroundColor: colors.mint },
  line: { width: 2, flex: 1, backgroundColor: colors.surfaceAlt, marginVertical: 3, minHeight: 20 },
  lineActive: { backgroundColor: colors.mint },
  stepLabel: { fontSize: 15, fontFamily: fonts.bold, color: colors.muted, marginLeft: 14 },
  stepLabelActive: { color: colors.white },
  stepHint: { fontSize: 12, fontFamily: fonts.medium, color: colors.mutedLight, marginLeft: 14, marginTop: 3, maxWidth: 230 },
  descriptionBox: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, marginTop: 6, borderWidth: 1, borderColor: colors.border },
  noteBox: { backgroundColor: colors.surfaceAlt, borderRadius: radius.lg, padding: 16, marginTop: 16, borderWidth: 1, borderColor: colors.border },
  noteHeader: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  boxLabel: { fontSize: 12, fontFamily: fonts.bold, color: colors.muted, marginBottom: 8 },
  noteLabel: { fontSize: 12, fontFamily: fonts.bold, color: colors.white },
  boxText: { fontSize: 14, fontFamily: fonts.medium, color: colors.text, lineHeight: 20 },
});
