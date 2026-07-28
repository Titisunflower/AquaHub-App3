// src/screens/NotificationsScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, SafeAreaView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { subscribeToMyReports } from "../firebase/reportsService";
import { colors, fonts, radius } from "../theme/colors";
import { formatDate } from "../utils/formatDate";
import EmptyState from "../components/EmptyState";

// Notifications are derived from report status changes. Every report that is
// "In Progress" or "Resolved" generates a notification-style entry here.
export default function NotificationsScreen() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToMyReports(user.uid, (reports) => {
      const notifications = reports
        .filter((r) => r.status !== "Pending")
        .map((r) => ({
          id: r.id,
          title:
            r.status === "Resolved"
              ? t("notifications.resolved").replace("{title}", r.title)
              : t("notifications.inProgress").replace("{title}", r.title),
          time: formatDate(r.updatedAt || r.createdAt),
          icon: r.status === "Resolved" ? "checkmark-circle" : "construct-outline",
          color: r.status === "Resolved" ? colors.statusResolved : colors.statusInProgress,
        }));
      setItems(notifications);
    });
    return unsub;
  }, [user, t]);

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View entering={FadeIn.duration(400)} style={styles.headerRow}>
        <Text style={styles.title}>{t("notifications.title")}</Text>
        <Text style={styles.subtitle}>{t("notifications.subtitle")}</Text>
      </Animated.View>

      <FlatList
        contentContainerStyle={styles.list}
        data={items}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="notifications-outline"
            title={t("notifications.emptyTitle")}
            subtitle={t("notifications.emptySubtitle")}
          />
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(index * 70).duration(400)} style={styles.row}>
            <View style={[styles.iconWrap, { backgroundColor: item.color + "22" }]}>
              <Ionicons name={item.icon} size={19} color={item.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.time}>{item.time}</Text>
            </View>
          </Animated.View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerRow: { paddingHorizontal: 20, paddingTop: 16, marginBottom: 8 },
  title: { fontSize: 21, fontFamily: fonts.extrabold, color: colors.white },
  subtitle: { fontSize: 12.5, fontFamily: fonts.medium, color: colors.muted, marginTop: 2 },
  list: { padding: 20, paddingBottom: 130 },
  row: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.surface,
    padding: 14, borderRadius: radius.lg, marginBottom: 10, borderWidth: 1, borderColor: colors.border,
  },
  iconWrap: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center", marginRight: 12 },
  itemTitle: { fontSize: 13.5, fontFamily: fonts.bold, color: colors.white, lineHeight: 19 },
  time: { fontSize: 11, fontFamily: fonts.medium, color: colors.mutedLight, marginTop: 3 },
});
