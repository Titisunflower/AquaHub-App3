// src/screens/AdminReportsScreen.js
// Admin analytics + a real, sortable, downloadable reports table — replaces
// the earlier "recent activity" list per supervisor feedback: this should
// read like a professional admin table, not a plain feed.
import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { subscribeToAllReports } from "../firebase/reportsService";
import { getUserProfile } from "../firebase/usersService";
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
  const [customerNames, setCustomerNames] = useState({});
  const [exporting, setExporting] = useState(false);
  const profileCache = useRef({});

  useEffect(() => {
    const unsub = subscribeToAllReports(setReports);
    return unsub;
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadNames() {
      const uniqueIds = [...new Set(reports.map((r) => r.userId))].filter(
        (id) => id && !(id in profileCache.current)
      );
      await Promise.all(
        uniqueIds.map(async (userId) => {
          const profile = await getUserProfile(userId);
          profileCache.current[userId] = profile?.fullName || "Unknown customer";
        })
      );
      if (!cancelled) setCustomerNames({ ...profileCache.current });
    }
    if (reports.length > 0) loadNames();
    return () => { cancelled = true; };
  }, [reports]);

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

  async function handleExport() {
    setExporting(true);
    try {
      const rows = reports
        .map(
          (r) => `
        <tr>
          <td>${escapeHtml(r.title || "")}</td>
          <td>${escapeHtml(customerNames[r.userId] || "—")}</td>
          <td>${escapeHtml(r.location || "")}</td>
          <td><span class="pill" style="background:${statusColor(r.status)}22;color:${statusColor(r.status)}">${escapeHtml(r.status || "")}</span></td>
          <td>${escapeHtml(formatDate(r.createdAt))}</td>
        </tr>`
        )
        .join("");

      const html = `
        <html>
          <head>
            <meta charset="utf-8" />
            <style>
              body { font-family: Helvetica, Arial, sans-serif; color: #07203C; padding: 32px; }
              h1 { font-size: 20px; margin-bottom: 2px; }
              .meta { color: #7D91A9; font-size: 11px; margin-bottom: 20px; }
              .stats { display: flex; gap: 16px; margin-bottom: 24px; }
              .stat { border: 1px solid #e2e6ea; border-radius: 10px; padding: 12px 16px; }
              .stat-value { font-size: 18px; font-weight: 700; }
              .stat-label { font-size: 10px; color: #7D91A9; }
              table { width: 100%; border-collapse: collapse; font-size: 11px; }
              th { text-align: left; background: #07203C; color: white; padding: 8px 10px; }
              td { padding: 8px 10px; border-bottom: 1px solid #e2e6ea; }
              tr:nth-child(even) td { background: #f7f9fb; }
              .pill { padding: 3px 8px; border-radius: 999px; font-weight: 700; font-size: 10px; }
            </style>
          </head>
          <body>
            <h1>AquaHub — WASAC Reports</h1>
            <div class="meta">Generated ${new Date().toLocaleString()} &middot; ${total} report${total === 1 ? "" : "s"}</div>
            <div class="stats">
              <div class="stat"><div class="stat-value">${total}</div><div class="stat-label">TOTAL REPORTS</div></div>
              <div class="stat"><div class="stat-value">${resolutionRate}%</div><div class="stat-label">RESOLUTION RATE</div></div>
              <div class="stat"><div class="stat-value">${newThisWeek}</div><div class="stat-label">NEW THIS WEEK</div></div>
            </div>
            <table>
              <thead>
                <tr><th>Title</th><th>Customer</th><th>Location</th><th>Status</th><th>Reported</th></tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </body>
        </html>`;

      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: "application/pdf", dialogTitle: "AquaHub reports" });
      }
    } catch (error) {
      Alert.alert("Could not export report", error.message || "Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(400)} style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrow}>WASAC</Text>
            <Text style={styles.headerTitle}>Reports & analytics</Text>
          </View>
          <TouchableOpacity style={styles.exportButton} onPress={handleExport} disabled={exporting || total === 0}>
            <Ionicons name="download-outline" size={16} color={colors.navy} />
            <Text style={styles.exportButtonText}>{exporting ? "Preparing…" : "Download"}</Text>
          </TouchableOpacity>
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
          <View style={styles.tableHeaderRow}>
            <Text style={styles.sectionLabel}>All reports</Text>
            <Text style={styles.tableCount}>{total}</Text>
          </View>

          {reports.length === 0 ? (
            <EmptyState
              icon="analytics-outline"
              title="No activity yet"
              subtitle="As customers submit reports, they'll show up here in a full table you can review and export."
            />
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View>
                <View style={styles.tableRowHeader}>
                  <Text style={[styles.th, { width: 170 }]}>Title</Text>
                  <Text style={[styles.th, { width: 130 }]}>Customer</Text>
                  <Text style={[styles.th, { width: 110 }]}>Status</Text>
                  <Text style={[styles.th, { width: 100 }]}>Reported</Text>
                </View>
                {reports.map((report, i) => (
                  <Animated.View key={report.id} entering={FadeInDown.delay(300 + i * 40).duration(350)}>
                    <TouchableOpacity
                      style={[styles.tableRow, i % 2 === 1 && styles.tableRowAlt]}
                      onPress={() => navigation.navigate("AdminReportDetail", { report })}
                      activeOpacity={0.75}
                    >
                      <Text style={[styles.td, styles.tdBold, { width: 170 }]} numberOfLines={1}>{report.title}</Text>
                      <Text style={[styles.td, { width: 130 }]} numberOfLines={1}>{customerNames[report.userId] || "—"}</Text>
                      <View style={{ width: 110 }}>
                        <View style={[styles.pill, { backgroundColor: statusColor(report.status) + "26" }]}>
                          <Text style={[styles.pillText, { color: statusColor(report.status) }]}>{report.status}</Text>
                        </View>
                      </View>
                      <Text style={[styles.td, { width: 100 }]}>{formatDate(report.createdAt)}</Text>
                    </TouchableOpacity>
                  </Animated.View>
                ))}
              </View>
            </ScrollView>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, paddingBottom: 130 },
  headerRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 },
  eyebrow: { color: colors.mint, fontSize: 11.5, fontFamily: fonts.bold, letterSpacing: 1 },
  headerTitle: { fontSize: 20, fontFamily: fonts.extrabold, color: colors.white, marginTop: 4 },
  exportButton: {
    flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.mint,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.pill, marginTop: 2,
  },
  exportButtonText: { color: colors.navy, fontFamily: fonts.bold, fontSize: 12 },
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
  sectionLabel: { fontSize: 13, fontFamily: fonts.bold, color: colors.mint },
  barRow: { marginBottom: 16 },
  barHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  barLabel: { fontSize: 13, fontFamily: fonts.bold, color: colors.white },
  barCount: { fontSize: 13, fontFamily: fonts.bold, color: colors.muted },
  barTrack: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceAlt, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 4 },
  tableHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  tableCount: { fontSize: 12, fontFamily: fonts.bold, color: colors.muted, backgroundColor: colors.surfaceAlt, paddingHorizontal: 9, paddingVertical: 3, borderRadius: radius.pill },
  tableRowHeader: { flexDirection: "row", borderBottomWidth: 1.5, borderBottomColor: colors.border, paddingBottom: 10, marginBottom: 4 },
  th: { fontSize: 10.5, fontFamily: fonts.bold, color: colors.muted, textTransform: "uppercase", letterSpacing: 0.4 },
  tableRow: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderRadius: 8 },
  tableRowAlt: { backgroundColor: colors.surfaceAlt + "55" },
  td: { fontSize: 12.5, fontFamily: fonts.medium, color: colors.text, paddingRight: 8 },
  tdBold: { fontFamily: fonts.bold, color: colors.white },
  pill: { alignSelf: "flex-start", paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill },
  pillText: { fontSize: 10.5, fontFamily: fonts.bold },
});
