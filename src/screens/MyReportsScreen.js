// src/screens/MyReportsScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn } from "react-native-reanimated";
import ReportCard from "../components/ReportCard";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { subscribeToMyReports } from "../firebase/reportsService";
import { colors, fonts } from "../theme/colors";
import { formatDate } from "../utils/formatDate";

export default function MyReportsScreen({ navigation, route }) {
  const showBack = route?.name === "MyReports";
  const { user } = useAuth();
  const { t } = useLanguage();
  const [reports, setReports] = useState([]);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToMyReports(user.uid, setReports);
    return unsub;
  }, [user]);

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View entering={FadeIn.duration(400)} style={styles.headerRow}>
        {showBack ? (
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={18} color={colors.white} />
          </TouchableOpacity>
        ) : null}
        <View>
          <Text style={styles.title}>{t("myReports.title")}</Text>
          <Text style={styles.subtitle}>
            {reports.length === 1 ? t("myReports.subtitleOne") : t("myReports.subtitleMany").replace("{count}", reports.length)}
          </Text>
        </View>
      </Animated.View>

      <FlatList
        contentContainerStyle={styles.list}
        data={reports}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="water-outline"
            title={t("myReports.emptyTitle")}
            subtitle={t("myReports.emptySubtitle")}
          />
        }
        renderItem={({ item, index }) => (
          <ReportCard
            index={index}
            report={{ ...item, createdAtLabel: formatDate(item.createdAt) }}
            onPress={() => navigation.navigate("ReportDetail", { report: item })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingTop: 16, marginBottom: 8, gap: 14 },
  backButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 21, fontFamily: fonts.extrabold, color: colors.white },
  subtitle: { fontSize: 12.5, fontFamily: fonts.medium, color: colors.muted, marginTop: 2 },
  list: { padding: 20, paddingBottom: 130 },
});
