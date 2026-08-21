// src/screens/AdminReportDetailScreen.js
import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView, Image, TouchableOpacity, Alert, TextInput, Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import Button from "../components/Button";
import StatusPill from "../components/StatusPill";
import SuccessOverlay from "../components/SuccessOverlay";
import { updateReportStatus } from "../firebase/reportsService";
import { getUserProfile } from "../firebase/usersService";
import { sendPushNotification } from "../services/pushNotifications";
import { sendStatusUpdateEmail } from "../services/emailNotifications";
import { colors, radius, fonts } from "../theme/colors";
import { formatDate } from "../utils/formatDate";

const STATUSES = ["Pending", "In Progress", "Resolved"];

export default function AdminReportDetailScreen({ route, navigation }) {
  const { report } = route.params;
  const [status, setStatus] = useState(report.status);
  const [note, setNote] = useState(report.adminNote || "");
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [customer, setCustomer] = useState(null);
  const [loadingCustomer, setLoadingCustomer] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getUserProfile(report.userId)
      .then((profile) => { if (!cancelled) setCustomer(profile); })
      .finally(() => { if (!cancelled) setLoadingCustomer(false); });
    return () => { cancelled = true; };
  }, [report.userId]);

  function callCustomer() {
    if (customer?.phone) Linking.openURL(`tel:${customer.phone}`);
  }

  function emailCustomer() {
    if (customer?.email) Linking.openURL(`mailto:${customer.email}`);
  }

  async function handleUpdate() {
    setSaving(true);
    try {
      await updateReportStatus(report.id, status, note);
      if (status !== report.status) {
        if (customer?.expoPushToken) {
          sendPushNotification(
            customer.expoPushToken,
            "AquaHub — report update",
            `Your report "${report.title}" is now ${status}.`
          ).catch(() => {});
        }
        if (customer?.email) {
          sendStatusUpdateEmail({
            toEmail: customer.email,
            toName: customer.fullName,
            reportTitle: report.title,
            status,
            note,
          }).catch(() => {});
        }
      }
      setShowSuccess(true);
    } catch (error) {
      Alert.alert("Could not update", error.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.duration(350)} style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={18} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Report details</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          {report.photoUrl ? (
            <Image source={{ uri: report.photoUrl }} style={styles.photo} />
          ) : (
            <View style={[styles.photo, styles.photoPlaceholder]}>
              <Ionicons name="water" size={36} color={colors.mint} />
            </View>
          )}

          <View style={styles.titleRow}>
            <Text style={styles.title}>{report.title}</Text>
            <StatusPill status={report.status} size="sm" />
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={13} color={colors.muted} />
            <Text style={styles.location}>{report.location}</Text>
          </View>
          <Text style={styles.date}>Reported on {formatDate(report.createdAt)}</Text>

          <View style={styles.contactCard}>
            <Text style={styles.boxLabel}>Contact customer</Text>
            {loadingCustomer ? (
              <Text style={styles.contactMuted}>Loading contact details…</Text>
            ) : (
              <>
                <Text style={styles.contactName}>{customer?.fullName || "Name not on file"}</Text>
                <TouchableOpacity
                  style={styles.contactRow}
                  onPress={callCustomer}
                  disabled={!customer?.phone}
                  activeOpacity={0.75}
                >
                  <View style={styles.contactIconWrap}>
                    <Ionicons name="call-outline" size={16} color={colors.mint} />
                  </View>
                  <Text style={[styles.contactValue, !customer?.phone && styles.contactMuted]}>
                    {customer?.phone || "No phone number on file"}
                  </Text>
                  {customer?.phone ? <Ionicons name="chevron-forward" size={16} color={colors.muted} /> : null}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.contactRow}
                  onPress={emailCustomer}
                  disabled={!customer?.email}
                  activeOpacity={0.75}
                >
                  <View style={styles.contactIconWrap}>
                    <Ionicons name="mail-outline" size={16} color={colors.mint} />
                  </View>
                  <Text style={[styles.contactValue, !customer?.email && styles.contactMuted]} numberOfLines={1}>
                    {customer?.email || "No email on file"}
                  </Text>
                  {customer?.email ? <Ionicons name="chevron-forward" size={16} color={colors.muted} /> : null}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.billRow}
                  onPress={() =>
                    navigation.navigate("AdminCreateBill", {
                      customer: {
                        userId: report.userId,
                        fullName: customer?.fullName || "Unknown customer",
                        phone: customer?.phone || "",
                        email: customer?.email || "",
                      },
                    })
                  }
                  activeOpacity={0.75}
                >
                  <View style={[styles.contactIconWrap, { backgroundColor: colors.mint + "22" }]}>
                    <Ionicons name="receipt-outline" size={16} color={colors.mint} />
                  </View>
                  <Text style={styles.billRowText}>Issue a bill</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                </TouchableOpacity>
              </>
            )}
          </View>

          {report.description ? (
            <View style={styles.box}>
              <Text style={styles.boxLabel}>Customer's description</Text>
              <Text style={styles.boxText}>{report.description}</Text>
            </View>
          ) : null}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(180).duration(400)}>
          <Text style={styles.sectionLabel}>Update status</Text>
          <View style={styles.statusRow}>
            {STATUSES.map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.statusChip, status === s && styles.statusChipActive]}
                onPress={() => setStatus(s)}
                activeOpacity={0.8}
              >
                <Text style={[styles.statusChipText, status === s && styles.statusChipTextActive]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionLabel}>Note to customer (optional)</Text>
          <TextInput
            style={styles.noteInput}
            placeholder="e.g. A technician has been assigned and will visit today."
            placeholderTextColor={colors.mutedLight}
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={4}
            scrollEnabled={false}
          />

          <Button title="Save update" variant="mint" onPress={handleUpdate} loading={saving} style={{ marginTop: 22 }} />
        </Animated.View>
      </ScrollView>

      <SuccessOverlay
        visible={showSuccess}
        title="Report updated"
        message="The status has been updated and the customer will see the change."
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
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 20, gap: 14 },
  backButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center",
  },
  headerTitle: { fontSize: 17, fontFamily: fonts.extrabold, color: colors.white },
  photo: { width: "100%", height: 190, borderRadius: radius.lg, backgroundColor: colors.surface },
  photoPlaceholder: { alignItems: "center", justifyContent: "center" },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginTop: 18, gap: 10 },
  title: { fontSize: 19, fontFamily: fonts.extrabold, color: colors.white, flex: 1 },
  metaRow: { flexDirection: "row", alignItems: "center", marginTop: 6, gap: 4 },
  location: { fontSize: 13.5, fontFamily: fonts.medium, color: colors.muted },
  date: { fontSize: 12, fontFamily: fonts.medium, color: colors.mutedLight, marginTop: 4 },
  box: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, marginTop: 18, borderWidth: 1, borderColor: colors.border },
  boxLabel: { fontSize: 12, fontFamily: fonts.bold, color: colors.muted, marginBottom: 8 },
  contactCard: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 16, marginTop: 18, borderWidth: 1, borderColor: colors.border },
  contactName: { fontSize: 15, fontFamily: fonts.extrabold, color: colors.white, marginBottom: 12 },
  contactRow: { flexDirection: "row", alignItems: "center", paddingVertical: 8 },
  contactIconWrap: {
    width: 32, height: 32, borderRadius: 10, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center", marginRight: 10,
  },
  contactValue: { flex: 1, fontSize: 13.5, fontFamily: fonts.bold, color: colors.white },
  contactMuted: { color: colors.mutedLight, fontFamily: fonts.medium },
  billRow: {
    flexDirection: "row", alignItems: "center", paddingVertical: 8, marginTop: 4,
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  billRowText: { flex: 1, fontSize: 13.5, fontFamily: fonts.bold, color: colors.mint },
  boxText: { fontSize: 14, fontFamily: fonts.medium, color: colors.text, lineHeight: 20 },
  sectionLabel: { fontSize: 13, fontFamily: fonts.bold, color: colors.mint, marginTop: 24, marginBottom: 12 },
  statusRow: { flexDirection: "row" },
  statusChip: {
    paddingHorizontal: 14, paddingVertical: 11, borderRadius: radius.pill, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border, marginRight: 8,
  },
  statusChipActive: { backgroundColor: colors.mint, borderColor: colors.mint },
  statusChipText: { fontSize: 12, color: colors.muted, fontFamily: fonts.bold },
  statusChipTextActive: { color: colors.navy },
  noteInput: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface,
    padding: 14, fontSize: 14, fontFamily: fonts.medium, color: colors.white, height: 104, textAlignVertical: "top",
  },
});
