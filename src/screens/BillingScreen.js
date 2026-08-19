// src/screens/BillingScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { subscribeToMyBills } from "../firebase/billsService";
import { colors, fonts, radius } from "../theme/colors";
import EmptyState from "../components/EmptyState";
import StatusPill from "../components/StatusPill";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function BillRow({ item, index, t, onPay }) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const isUnpaid = item.status !== "Paid";
  return (
    <AnimatedPressable
      entering={FadeInDown.delay(index * 70).duration(400)}
      style={[styles.billRow, style]}
      onPressIn={() => (scale.value = withSpring(0.98, { damping: 18, stiffness: 300 }))}
      onPressOut={() => (scale.value = withSpring(1, { damping: 14, stiffness: 220 }))}
      onPress={isUnpaid ? () => onPay(item) : undefined}
    >
      <View style={styles.billIconWrap}>
        <Ionicons name="receipt-outline" size={20} color={colors.mint} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.period}>{item.period}</Text>
        <Text style={styles.due}>{t("billing.due").replace("{date}", item.dueDate)}</Text>
      </View>
      <View style={{ alignItems: "flex-end", gap: 6 }}>
        <Text style={styles.amount}>{Number(item.amountDue).toLocaleString()} {t("common.rwf")}</Text>
        {isUnpaid ? (
          <TouchableOpacity style={styles.payButton} onPress={() => onPay(item)}>
            <Text style={styles.payButtonText}>{t("billing.payNow")}</Text>
          </TouchableOpacity>
        ) : (
          <StatusPill status="Resolved" size="sm" />
        )}
      </View>
    </AnimatedPressable>
  );
}

export default function BillingScreen({ navigation }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [bills, setBills] = useState([]);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToMyBills(user.uid, setBills);
    return unsub;
  }, [user]);

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View entering={FadeIn.duration(400)} style={styles.headerRow}>
        {navigation.canGoBack?.() ? (
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={18} color={colors.white} />
          </TouchableOpacity>
        ) : null}
        <View>
          <Text style={styles.title}>{t("billing.title")}</Text>
          <Text style={styles.subtitle}>{t("billing.subtitle")}</Text>
        </View>
      </Animated.View>

      <FlatList
        contentContainerStyle={styles.list}
        data={bills}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="receipt-outline"
            title={t("billing.emptyTitle")}
            subtitle={t("billing.emptySubtitle")}
          />
        }
        renderItem={({ item, index }) => (
          <BillRow item={item} index={index} t={t} onPay={(bill) => navigation.navigate("Payment", { bill })} />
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
  billRow: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, padding: 15, borderRadius: radius.lg,
    marginBottom: 12, borderWidth: 1, borderColor: colors.border,
  },
  billIconWrap: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center", marginRight: 12,
  },
  period: { fontSize: 15, fontFamily: fonts.extrabold, color: colors.white },
  due: { fontSize: 12, fontFamily: fonts.medium, color: colors.mutedLight, marginTop: 3 },
  amount: { fontSize: 15, fontFamily: fonts.extrabold, color: colors.white },
  payButton: { backgroundColor: colors.mint, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill },
  payButtonText: { color: colors.navy, fontFamily: fonts.bold, fontSize: 11 },
});
