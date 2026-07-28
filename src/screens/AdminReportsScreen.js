// src/screens/AdminReportsScreen.js
// Lightweight admin analytics: status breakdown, resolution rate, and a
// feed of the most recent activity across all customer reports.
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { subscribeToAllReports } from "../firebase/reportsService";
import { statusColor } from "../components/StatusPill";
import EmptyState from "../components/EmptyState";
import { colors, radius, fonts } from "../theme/colors";
import { formatDate } from "../utils/formatDate";

const STATUSES = ["Pending", "In Progress", "Resolved"];
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function toMillis(value) {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate().getTime();
  if (value instanceof Date) return value.getTime();
  return null;
}

export default function AdminReportsScreen({ navigation }) {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    const unsub = subscribeToAllReports(setReports);
    return unsub;
  }, []);

  const total = reports.length;
  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = reports.filter((r) => r.status === s).length;
    return acc;
  }, {});
  const resolutionRate = total > 0 ? Math.round((counts.Resolved / total) * 100) : 0;
  const newThisWeek = reports.filter((r) => {
    const ms = toMillis(r.createdAt);
    return ms && Date.now() - ms <= WEEK_MS;
  }).length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(400)} style={styles.headerRow}>
          <Text style={styles.eyebrow}>WASAC</Text>
          <Text style={styles.headerTitle}>Reports & analytics</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(400).springify().damping(18)} style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{total}</Text>
            <Text style={styles.summaryLabel}>Total reports</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryValue, { color: colors.mint }]}>{resolutionRate}%</Text>
            <Text style={styles.summaryLabel}>Resolution rate</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryValue, { color: colors.blue }]}>{newThisWeek}</Text>
            <Text style={styles.summaryLabel}>New this week</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(180).duration(400)} style={styles.card}>
          <Text style={styles.sectionLabel}>Status breakdown</Text>
          {STATUSES.map((s) => {
            const count = counts[s];
            const pct = total > 0 ? (count / total) * 100 : 0;
            const tint = statusColor(s);
            return (
              <View key={s} style={styles.barRow}>
                <View style={styles.barHeader}>
                  <Text style={styles.barLabel}>{s}</Text>
                  <Text style={styles.barCount}>{count}</Text>
                </View>
                <View style={styles.barTrack}>
                  <Animated.View
                    entering={FadeInDown.delay(220).duration(500)}
                    style={[styles.barFill, { width: `${Math.max(pct, count > 0 ? 4 : 0)}%`, backgroundColor: tint }]}
                  />
                </View>
              </View>
            );
          })}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(260).duration(400)} style={styles.card}>
          <Text style={styles.sectionLabel}>Recent activity</Text>
          {reports.length === 0 ? (
            <EmptyState
              icon="analytics-outline"
              title="No activity yet"
              subtitle="As customers submit reports, the latest ones will show up here."
            />
          ) : (
            reports.slice(0, 6).map((report, i) => (
              <Animated.View key={report.id} entering={FadeInDown.delay(300 + i * 60).duration(350)}>
                <TouchableOpacity
                  style={styles.activityRow}
                  onPress={() => navigation.navigate("AdminReportDetail", { report })}
                  activeOpacity={0.75}
                >
                  <View style={[styles.activityDot, { backgroundColor: statusColor(report.status) }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.activityTitle} numberOfLines={1}>{report.title}</Text>
                    <Text style={styles.activityMeta}>{report.status} · {formatDate(report.createdAt)}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                </TouchableOpacity>
              </Animated.View>
            ))
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, paddingBottom: 130 },
  headerRow: { marginBottom: 20 },
  eyebrow: { color: colors.mint, fontSize: 11.5, fontFamily: fonts.bold, letterSpacing: 1 },
  headerTitle: { fontSize: 20, fontFamily: fonts.extrabold, color: colors.white, marginTop: 4 },
  summaryRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  summaryCard: {
    flex: 1, backgroundColor: colors.surface, borderRadius: radius.lg, padding: 14,
    borderWidth: 1, borderColor: colors.border,
  },
  summaryValue: { fontSize: 20, fontFamily: fonts.extrabold, color: colors.white },
  summaryLabel: { fontSize: 11, fontFamily: fonts.medium, color: colors.muted, marginTop: 4 },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg, padding: 18, marginBottom: 16,
    borderWidth: 1, borderColor: colors.border,
  },
  sectionLabel: { fontSize: 13, fontFamily: fonts.bold, color: colors.mint, marginBottom: 16 },
  barRow: { marginBottom: 16 },
  barHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  barLabel: { fontSize: 13, fontFamily: fonts.bold, color: colors.white },
  barCount: { fontSize: 13, fontFamily: fonts.bold, color: colors.muted },
  barTrack: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceAlt, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 4 },
  activityRow: {
    flexDirection: "row", alignItems: "center", paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  activityDot: { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
  activityTitle: { fontSize: 13.5, fontFamily: fonts.bold, color: colors.white },
  activityMeta: { fontSize: 11.5, fontFamily: fonts.medium, color: colors.mutedLight, marginTop: 2 },
});
