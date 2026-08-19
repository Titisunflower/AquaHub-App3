// src/screens/PaymentScreen.js
//
// Mobile Money bill payment (MTN MoMo / Airtel Money — WASAC's real two USSD
// options, see wasac.rw/en/my-bill/payment-options). The "processing" step is
// simulated (no real merchant/payment-gateway account behind it — see
// README), but the resulting bill update is a real Firestore write.
import React, { useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import InputField from "../components/InputField";
import Button from "../components/Button";
import SuccessOverlay from "../components/SuccessOverlay";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { payBill } from "../firebase/billsService";
import { colors, radius, fonts } from "../theme/colors";

// Brand-colored badges, not the companies' actual logo artwork — see chat.
const PROVIDERS = [
  { id: "mtn", label: "MTN MoMo", badgeText: "MTN", badgeBg: "#FFCC00", badgeColor: "#0A0A0A" },
  { id: "airtel", label: "Airtel Money", badgeText: "airtel", badgeBg: "#ED1C24", badgeColor: "#FFFFFF" },
];

export default function PaymentScreen({ route, navigation }) {
  const { bill } = route.params;
  const { profile } = useAuth();
  const { t } = useLanguage();
  const [phone, setPhone] = useState(profile?.phone || "");
  const [providerId, setProviderId] = useState(PROVIDERS[0].id);
  const [processing, setProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const provider = PROVIDERS.find((p) => p.id === providerId);

  async function handlePay() {
    if (!phone.trim()) {
      Alert.alert(t("payment.missingPhoneTitle"), t("payment.missingPhoneMessage"));
      return;
    }
    setProcessing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1800));
      await payBill(bill.id, bill.amountDue);
      setShowSuccess(true);
    } catch (error) {
      Alert.alert(t("payment.errorTitle"), error.message || t("payment.errorMessage"));
    } finally {
      setProcessing(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View entering={FadeIn.duration(400)} style={styles.headerRow}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} disabled={processing}>
          <Ionicons name="arrow-back" size={18} color={colors.white} />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>{t("payment.title")}</Text>
          <Text style={styles.subtitle}>{t("payment.subtitle")}</Text>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.summaryCard}>
        <View style={[styles.providerBadge, { backgroundColor: provider.badgeBg }]}>
          <Text style={[styles.providerBadgeText, { color: provider.badgeColor }]}>{provider.badgeText}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.summaryLabel}>{t("payment.periodLabel")}</Text>
          <Text style={styles.summaryPeriod}>{bill.period}</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.summaryLabel}>{t("payment.amountLabel")}</Text>
          <Text style={styles.summaryAmount}>{Number(bill.amountDue).toLocaleString()} {t("common.rwf")}</Text>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(140).duration(400)} style={{ paddingHorizontal: 20 }}>
        <Text style={styles.methodLabel}>{t("payment.methodLabel")}</Text>
        <View style={styles.providerRow}>
          {PROVIDERS.map((p) => {
            const selected = p.id === providerId;
            return (
              <TouchableOpacity
                key={p.id}
                style={[styles.providerOption, selected && styles.providerOptionSelected]}
                onPress={() => setProviderId(p.id)}
                disabled={processing}
                activeOpacity={0.8}
              >
                <View style={[styles.providerBadge, styles.providerBadgeSm, { backgroundColor: p.badgeBg }]}>
                  <Text style={[styles.providerBadgeTextSm, { color: p.badgeColor }]}>{p.badgeText}</Text>
                </View>
                <Text style={[styles.providerOptionLabel, selected && styles.providerOptionLabelSelected]}>
                  {p.label}
                </Text>
                {selected ? <Ionicons name="checkmark-circle" size={18} color={colors.mint} /> : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).duration(400)} style={{ paddingHorizontal: 20 }}>
        <InputField
          label={t("payment.phoneLabel")}
          placeholder={t("payment.phonePlaceholder")}
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
          editable={!processing}
        />

        <Button
          title={processing ? t("payment.processingTitle") : t("payment.payButton").replace("{provider}", provider.label)}
          variant="mint"
          onPress={handlePay}
          loading={processing}
          style={{ marginTop: 12 }}
        />
        {processing ? <Text style={styles.processingHint}>{t("payment.processingMessage")}</Text> : null}
      </Animated.View>

      <SuccessOverlay
        visible={showSuccess}
        title={t("payment.successTitle")}
        message={t("payment.successMessage")}
        buttonLabel={t("payment.successButton")}
        onDone={() => {
          setShowSuccess(false);
          navigation.goBack();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerRow: { flexDirection: "row", alignItems: "center", padding: 20, gap: 14 },
  backButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 21, fontFamily: fonts.extrabold, color: colors.white },
  subtitle: { fontSize: 12.5, fontFamily: fonts.medium, color: colors.muted, marginTop: 3 },
  summaryCard: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: radius.lg,
    padding: 16, marginHorizontal: 20, marginBottom: 24, borderWidth: 1, borderColor: colors.border,
  },
  providerBadge: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: "center", justifyContent: "center", marginRight: 14,
  },
  providerBadgeText: { fontSize: 11, fontFamily: fonts.extrabold, letterSpacing: 0.3 },
  summaryLabel: { fontSize: 11, fontFamily: fonts.medium, color: colors.muted },
  summaryPeriod: { fontSize: 14.5, fontFamily: fonts.extrabold, color: colors.white, marginTop: 3 },
  summaryAmount: { fontSize: 14.5, fontFamily: fonts.extrabold, color: colors.mint, marginTop: 3 },
  methodLabel: { fontSize: 13, fontFamily: fonts.bold, color: colors.mint, marginBottom: 12 },
  providerRow: { gap: 10, marginBottom: 24 },
  providerOption: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: radius.lg,
    padding: 12, borderWidth: 1.5, borderColor: colors.border, gap: 12,
  },
  providerOptionSelected: { borderColor: colors.mint },
  providerBadgeSm: { width: 36, height: 36, borderRadius: 11, marginRight: 0 },
  providerBadgeTextSm: { fontSize: 9.5, fontFamily: fonts.extrabold, letterSpacing: 0.2 },
  providerOptionLabel: { flex: 1, fontSize: 13.5, fontFamily: fonts.bold, color: colors.muted },
  providerOptionLabelSelected: { color: colors.white },
  processingHint: { textAlign: "center", color: colors.muted, fontSize: 12, fontFamily: fonts.medium, marginTop: 14 },
});
