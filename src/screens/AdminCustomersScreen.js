// src/screens/AdminCustomersScreen.js
// Customer directory for admins — derived from everyone who has submitted a
// report (there's no separate registration feed admins can see), so this is
// "customers WASAC has heard from" rather than every signed-up account.
import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { subscribeToAllReports } from "../firebase/reportsService";
import { getUserProfile } from "../firebase/usersService";
import EmptyState from "../components/EmptyState";
import { colors, radius, fonts } from "../theme/colors";

export default function AdminCustomersScreen({ navigation }) {
  const [reports, setReports] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const profileCache = useRef({});

  useEffect(() => {
    const unsub = subscribeToAllReports(setReports);
    return unsub;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadCustomers() {
      const uniqueIds = [...new Set(reports.map((r) => r.userId))].filter(Boolean);
      const list = await Promise.all(
        uniqueIds.map(async (userId) => {
          if (!(userId in profileCache.current)) {
            profileCache.current[userId] = await getUserProfile(userId);
          }
          const profile = profileCache.current[userId];
          const customerReports = reports.filter((r) => r.userId === userId);
          return {
            userId,
            fullName: profile?.fullName || "Unknown customer",
            email: profile?.email || "",
            phone: profile?.phone || "",
            reportCount: customerReports.length,
          };
        })
      );
      if (!cancelled) {
        list.sort((a, b) => a.fullName.localeCompare(b.fullName));
        setCustomers(list);
        setLoading(false);
      }
    }

    if (reports.length > 0) {
      loadCustomers();
    } else {
      setLoading(false);
    }
    return () => {
      cancelled = true;
    };
  }, [reports]);

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View entering={FadeIn.duration(400)} style={styles.headerRow}>
        <Text style={styles.eyebrow}>WASAC</Text>
        <Text style={styles.headerTitle}>Customers</Text>
        <Text style={styles.subtitle}>{customers.length} customer{customers.length === 1 ? "" : "s"} on record</Text>
      </Animated.View>

      <FlatList
        contentContainerStyle={styles.list}
        data={customers}
        keyExtractor={(item) => item.userId}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !loading && (
            <EmptyState
              icon="people-outline"
              title="No customers yet"
              subtitle="Once customers start submitting reports, they'll show up here so you can manage their accounts and bills."
            />
          )
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(index * 60).duration(400)}>
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => navigation.navigate("AdminCreateBill", { customer: item })}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.fullName.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name} numberOfLines={1}>{item.fullName}</Text>
                <Text style={styles.meta} numberOfLines={1}>{item.phone || item.email || "No contact on file"}</Text>
              </View>
              <View style={styles.reportBadge}>
                <Text style={styles.reportBadgeText}>{item.reportCount}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} style={{ marginLeft: 8 }} />
            </TouchableOpacity>
          </Animated.View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerRow: { paddingHorizontal: 20, paddingTop: 8, marginBottom: 8 },
  eyebrow: { color: colors.mint, fontSize: 11.5, fontFamily: fonts.bold, letterSpacing: 1 },
  headerTitle: { fontSize: 20, fontFamily: fonts.extrabold, color: colors.white, marginTop: 4 },
  subtitle: { fontSize: 12.5, fontFamily: fonts.medium, color: colors.muted, marginTop: 4 },
  list: { padding: 20, paddingBottom: 130 },
  card: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: radius.lg,
    padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.border,
  },
  avatar: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center", marginRight: 12,
  },
  avatarText: { color: colors.mint, fontSize: 17, fontFamily: fonts.extrabold },
  name: { fontSize: 14.5, fontFamily: fonts.bold, color: colors.white },
  meta: { fontSize: 12, fontFamily: fonts.medium, color: colors.muted, marginTop: 3 },
  reportBadge: {
    backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, minWidth: 26, height: 26,
    alignItems: "center", justifyContent: "center", paddingHorizontal: 6,
  },
  reportBadgeText: { color: colors.mint, fontSize: 12, fontFamily: fonts.bold },
});
