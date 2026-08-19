// src/screens/CustomerDashboardScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown, FadeInUp } from "react-native-reanimated";
import StatusPill from "../components/StatusPill";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { subscribeToMyReports } from "../firebase/reportsService";
import { subscribeToMyBills } from "../firebase/billsService";
import { savePushToken } from "../firebase/usersService";
import { registerForPushNotificationsAsync } from "../services/pushNotifications";
import { colors, radius, fonts } from "../theme/colors";

export default function CustomerDashboardScreen({ navigation }) {
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const [reports, setReports] = useState([]);
  const [latestBill, setLatestBill] = useState(null);

  useEffect(() => {
    if (!user) return;
    const unsubReports = subscribeToMyReports(user.uid, setReports);
    const unsubBills = subscribeToMyBills(user.uid, (bills) => setLatestBill(bills[0] || null));
    return () => {
      unsubReports();
      unsubBills();
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;
    registerForPushNotificationsAsync()
      .then((token) => token && savePushToken(user.uid, token))
      .catch(() => {});
  }, [user]);

  const pendingCount = reports.filter((report) => report.status !== "Resolved").length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(400)} style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{t("dashboard.greeting").replace("{name}", profile?.fullName?.split(" ")[0] || "there")} 👋</Text>
            <Text style={styles.subGreeting}>{t("dashboard.subGreeting")}</Text>
          </View>
          <TouchableOpacity style={styles.avatarBubble} onPress={() => navigation.navigate("Profile")}>
            <Text style={styles.avatarText}>{(profile?.fullName || "U").charAt(0).toUpperCase()}</Text>
          </TouchableOpacity>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(450).springify().damping(18)} style={styles.billCard}>
          <View style={styles.billIconWrap}>
            <Ionicons name="water" size={22} color={colors.mint} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.billLabel}>{t("dashboard.currentBalance")}</Text>
            <Text style={styles.billAmount}>
              {latestBill ? `${(latestBill.amountDue - (latestBill.amountPaid || 0)).toLocaleString()} ${t("common.rwf")}` : t("dashboard.noBillYet")}
            </Text>
            {latestBill && <Text style={styles.billPeriod}>{latestBill.period} · {latestBill.status}</Text>}
          </View>
          <TouchableOpacity style={styles.billButton} onPress={() => navigation.navigate("Billing")}>
            <Text style={styles.billButtonText}>{t("dashboard.view")}</Text>
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.actionsGrid}>
          <QuickAction delay={180} icon="water-outline" label={t("dashboard.reportIssue")} tint={colors.mint} onPress={() => navigation.navigate("ReportIssue")} />
          <QuickAction delay={240} icon="list-outline" label={t("dashboard.myReports")} tint={colors.blue} badge={pendingCount > 0 ? pendingCount : null} onPress={() => navigation.navigate("MyReports")} />
          <QuickAction delay={300} icon="receipt-outline" label={t("dashboard.myBills")} tint={colors.mint} onPress={() => navigation.navigate("Billing")} />
          <QuickAction delay={360} icon="person-outline" label={t("dashboard.profile")} tint={colors.blue} onPress={() => navigation.navigate("Profile")} />
        </View>

        <Animated.View entering={FadeInUp.delay(420).duration(450)} style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t("dashboard.recentReports")}</Text>
            <TouchableOpacity onPress={() => navigation.navigate("MyReports")}>
              <Text style={styles.linkText}>{t("dashboard.seeAll")}</Text>
            </TouchableOpacity>
          </View>

          {reports.length === 0 ? (
            <Text style={styles.emptyText}>{t("dashboard.noReportsYet")}</Text>
          ) : (
            reports.slice(0, 3).map((report, i) => (
              <Animated.View key={report.id} entering={FadeInUp.delay(460 + i * 70).duration(400)}>
                <TouchableOpacity style={styles.recentItem} onPress={() => navigation.navigate("ReportDetail", { report })} activeOpacity={0.75}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.recentTitle} numberOfLines={1}>{report.title}</Text>
                    <Text style={styles.recentMeta} numberOfLines={1}>{report.location}</Text>
                  </View>
                  <StatusPill status={report.status} size="sm" />
                </TouchableOpacity>
              </Animated.View>
            ))
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

function QuickAction({ icon, label, onPress, badge, tint, delay }) {
  return (
    <Animated.View entering={FadeInUp.delay(delay).duration(400)} style={styles.actionItemWrap}>
      <TouchableOpacity style={styles.actionItem} onPress={onPress} activeOpacity={0.8}>
        <View style={[styles.actionIconWrap, { backgroundColor: tint + "22" }]}>
          <Ionicons name={icon} size={21} color={tint} />
          {badge ? (
            <View style={styles.actionBadge}>
              <Text style={styles.actionBadgeText}>{badge}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.actionLabel}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, paddingBottom: 130 },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 22 },
  greeting: { fontSize: 21, fontFamily: fonts.extrabold, color: colors.white },
  subGreeting: { fontSize: 13, fontFamily: fonts.medium, color: colors.muted, marginTop: 4 },
  avatarBubble: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center", marginLeft: 12, borderWidth: 1, borderColor: colors.border,
  },
  avatarText: { color: colors.mint, fontFamily: fonts.extrabold, fontSize: 17 },
  billCard: {
    borderRadius: radius.lg, padding: 18, flexDirection: "row", alignItems: "center", marginBottom: 20,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  billIconWrap: {
    width: 46, height: 46, borderRadius: 15, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center", marginRight: 14,
  },
  billLabel: { color: colors.muted, fontSize: 12, fontFamily: fonts.medium },
  billAmount: { color: colors.white, fontSize: 19, fontFamily: fonts.extrabold, marginTop: 4 },
  billPeriod: { color: colors.muted, fontSize: 11.5, fontFamily: fonts.medium, marginTop: 4 },
  billButton: { backgroundColor: colors.mint, paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.pill },
  billButtonText: { color: colors.navy, fontFamily: fonts.bold, fontSize: 12.5 },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginBottom: 20 },
  actionItemWrap: { width: "48%" },
  actionItem: {
    alignItems: "center", backgroundColor: colors.surface, borderRadius: radius.lg, paddingVertical: 16, marginBottom: 12,
    borderWidth: 1, borderColor: colors.border,
  },
  actionIconWrap: { width: 50, height: 50, borderRadius: 16, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  actionBadge: {
    position: "absolute", top: -6, right: -6, backgroundColor: colors.danger, borderRadius: 9,
    minWidth: 18, height: 18, alignItems: "center", justifyContent: "center", paddingHorizontal: 3,
    borderWidth: 2, borderColor: colors.surface,
  },
  actionBadgeText: { color: colors.white, fontSize: 10, fontFamily: fonts.bold },
  actionLabel: { fontSize: 12.5, color: colors.white, fontFamily: fonts.bold, textAlign: "center" },
  sectionCard: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 18, borderWidth: 1, borderColor: colors.border },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 15.5, fontFamily: fonts.extrabold, color: colors.white },
  linkText: { color: colors.mint, fontSize: 12.5, fontFamily: fonts.bold },
  emptyText: { color: colors.muted, fontSize: 13, fontFamily: fonts.medium },
  recentItem: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.surfaceAlt,
    padding: 13, borderRadius: radius.md, marginTop: 8,
  },
  recentTitle: { color: colors.white, fontFamily: fonts.bold, fontSize: 13.5 },
  recentMeta: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12, marginTop: 2 },
});
