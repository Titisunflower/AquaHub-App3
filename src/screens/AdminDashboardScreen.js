// src/screens/AdminDashboardScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown, Layout } from "react-native-reanimated";
import ReportCard from "../components/ReportCard";
import EmptyState from "../components/EmptyState";
import { subscribeToAllReports } from "../firebase/reportsService";
import { useAuth } from "../context/AuthContext";
import { colors, fonts, radius } from "../theme/colors";
import { formatDate } from "../utils/formatDate";

const FILTERS = ["All", "Pending", "In Progress", "Resolved"];

export default function AdminDashboardScreen({ navigation }) {
  const { logOut } = useAuth();
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const unsub = subscribeToAllReports(setReports);
    return unsub;
  }, []);

  const filtered = filter === "All" ? reports : reports.filter((r) => r.status === filter);
  const stats = {
    total: reports.length,
    pending: reports.filter((r) => r.status === "Pending").length,
    resolved: reports.filter((r) => r.status === "Resolved").length,
  };

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View entering={FadeIn.duration(400)} style={styles.headerRow}>
        <View>
          <Text style={styles.eyebrow}>WASAC</Text>
          <Text style={styles.headerTitle}>Admin dashboard</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={logOut}>
          <Ionicons name="log-out-outline" size={20} color={colors.white} />
        </TouchableOpacity>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100).duration(400).springify().damping(18)} style={styles.statsRow}>
        <StatCard icon="documents-outline" label="Total" value={stats.total} tint={colors.blue} />
        <StatCard icon="time-outline" label="Pending" value={stats.pending} tint={colors.slate} />
        <StatCard icon="checkmark-done-outline" label="Resolved" value={stats.resolved} tint={colors.mint} />
      </Animated.View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={{ paddingHorizontal: 20 }}>
        {FILTERS.map((f) => {
          const active = filter === f;
          return (
            <TouchableOpacity key={f} onPress={() => setFilter(f)} activeOpacity={0.8}>
              <Animated.View layout={Layout.springify()} style={[styles.filterChip, active && styles.filterChipActive]}>
                <Text style={[styles.filterText, active && styles.filterTextActive]}>{f}</Text>
              </Animated.View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <FlatList
        contentContainerStyle={{ padding: 20, paddingBottom: 130 }}
        data={filtered}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="checkmark-done-outline"
            title="Nothing here"
            subtitle={`No reports currently have the status "${filter}".`}
          />
        }
        renderItem={({ item, index }) => (
          <ReportCard
            index={index}
            report={{ ...item, createdAtLabel: formatDate(item.createdAt) }}
            onPress={() => navigation.navigate("AdminReportDetail", { report: item })}
          />
        )}
      />
    </SafeAreaView>
  );
}

function StatCard({ icon, label, value, tint }) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIconWrap, { backgroundColor: tint + "22" }]}>
        <Ionicons name={icon} size={17} color={tint} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 8 },
  eyebrow: { color: colors.mint, fontSize: 11.5, fontFamily: fonts.bold, letterSpacing: 1 },
  headerTitle: { fontSize: 20, fontFamily: fonts.extrabold, color: colors.white, marginTop: 4 },
  logoutButton: {
    width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center",
  },
  statsRow: { flexDirection: "row", paddingHorizontal: 20, marginTop: 20, marginBottom: 16, gap: 10 },
  statCard: {
    flex: 1, backgroundColor: colors.surface, borderRadius: radius.lg, padding: 14, alignItems: "flex-start",
    borderWidth: 1, borderColor: colors.border,
  },
  statIconWrap: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  statValue: { fontSize: 20, fontFamily: fonts.extrabold, color: colors.white },
  statLabel: { fontSize: 11, fontFamily: fonts.medium, color: colors.muted, marginTop: 2 },
  filterRow: { flexGrow: 0, marginBottom: 8 },
  filterChip: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.pill, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border, marginRight: 8,
  },
  filterChipActive: { backgroundColor: colors.mint, borderColor: colors.mint },
  filterText: { fontSize: 12.5, color: colors.muted, fontFamily: fonts.bold },
  filterTextActive: { color: colors.navy },
});
