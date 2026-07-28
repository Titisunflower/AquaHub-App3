// src/screens/AdminCreateBillScreen.js
import React, { useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import InputField from "../components/InputField";
import Button from "../components/Button";
import SuccessOverlay from "../components/SuccessOverlay";
import { createBill } from "../firebase/billsService";
import { colors, fonts, radius } from "../theme/colors";

export default function AdminCreateBillScreen({ route, navigation }) {
  const { customer } = route.params;
  const [period, setPeriod] = useState("");
  const [amountDue, setAmountDue] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  async function handleCreate() {
    if (!period || !amountDue || !dueDate) {
      Alert.alert("Missing information", "Please fill in the period, amount, and due date.");
      return;
    }
    const amount = Number(amountDue);
    if (Number.isNaN(amount) || amount <= 0) {
      Alert.alert("Invalid amount", "Please enter a valid amount in RWF.");
      return;
    }
    setSaving(true);
    try {
      await createBill({ userId: customer.userId, period, amountDue: amount, dueDate });
      setShowSuccess(true);
    } catch (error) {
      Alert.alert("Could not create bill", error.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(400)} style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={18} color={colors.white} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Issue a bill</Text>
            <Text style={styles.subtitle}>For {customer.fullName}</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          <View style={styles.customerCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{customer.fullName.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.customerName} numberOfLines={1}>{customer.fullName}</Text>
              <Text style={styles.customerMeta} numberOfLines={1}>{customer.phone || customer.email || "No contact on file"}</Text>
            </View>
          </View>

          <InputField label="Billing period" placeholder="e.g. August 2026" value={period} onChangeText={setPeriod} />
          <InputField label="Amount due (RWF)" placeholder="e.g. 8500" keyboardType="numeric" value={amountDue} onChangeText={setAmountDue} />
          <InputField label="Due date" placeholder="e.g. 2026-08-05" value={dueDate} onChangeText={setDueDate} />

          <Button title="Issue bill" variant="mint" onPress={handleCreate} loading={saving} style={{ marginTop: 12 }} />
        </Animated.View>
      </ScrollView>

      <SuccessOverlay
        visible={showSuccess}
        title="Bill issued!"
        message={`${customer.fullName} will see this bill in their account right away.`}
        buttonLabel="Done"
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
  scroll: { padding: 20, paddingBottom: 60 },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 22, gap: 14 },
  backButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 21, fontFamily: fonts.extrabold, color: colors.white },
  subtitle: { fontSize: 12.5, fontFamily: fonts.medium, color: colors.muted, marginTop: 3 },
  customerCard: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: radius.lg,
    padding: 14, marginBottom: 22, borderWidth: 1, borderColor: colors.border,
  },
  avatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center", marginRight: 12,
  },
  avatarText: { color: colors.mint, fontSize: 15, fontFamily: fonts.extrabold },
  customerName: { fontSize: 14, fontFamily: fonts.bold, color: colors.white },
  customerMeta: { fontSize: 12, fontFamily: fonts.medium, color: colors.muted, marginTop: 2 },
});
