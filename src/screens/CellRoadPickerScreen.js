// src/screens/CellRoadPickerScreen.js
//
// Structured "pick, don't type" location picker scoped to Kimisagara Sector —
// real Cells (from Kimisagara's official administrative subdivisions) and
// real named roads (from OpenStreetMap). A house/plot number field fills the
// gap for anything more specific, since no public dataset of individual
// house numbers exists to pick from.
import React, { useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import InputField from "../components/InputField";
import Button from "../components/Button";
import { useLanguage } from "../context/LanguageContext";
import { colors, radius, fonts } from "../theme/colors";

// Kimisagara Sector's real administrative Cells.
const CELLS = ["Kamuhoza", "Katabaro", "Kimisagara"];

// Real named roads within Kimisagara Sector (OpenStreetMap).
const ROADS = ["KN 1 Road", "KN 7 Road", "KN 20 Avenue", "KN 114 Street", "KN 118 Street", "Kigali-Gatuna Road", "Nyabugogo Boulevard"];

export default function CellRoadPickerScreen({ navigation, route }) {
  const { t } = useLanguage();
  const onConfirm = route.params?.onConfirm;
  const [cell, setCell] = useState(null);
  const [road, setRoad] = useState(null);
  const [houseNumber, setHouseNumber] = useState("");

  function handleConfirm() {
    const parts = [];
    if (road) parts.push(road);
    if (cell) parts.push(`${cell} Cell`);
    if (houseNumber.trim()) parts.push(`${t("reportIssue.house")} ${houseNumber.trim()}`);
    onConfirm?.(parts.join(", "));
    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={18} color={colors.white} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>{t("reportIssue.pickerTitle")}</Text>
            <Text style={styles.subtitle}>{t("reportIssue.pickerSubtitle")}</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>{t("reportIssue.cellLabel")}</Text>
        <View style={styles.optionsWrap}>
          {CELLS.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.option, cell === c && styles.optionSelected]}
              onPress={() => setCell(c)}
              activeOpacity={0.75}
            >
              <Text style={[styles.optionText, cell === c && styles.optionTextSelected]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionLabel}>{t("reportIssue.roadLabel")}</Text>
        <View style={styles.optionsWrap}>
          {ROADS.map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.option, road === r && styles.optionSelected]}
              onPress={() => setRoad(road === r ? null : r)}
              activeOpacity={0.75}
            >
              <Text style={[styles.optionText, road === r && styles.optionTextSelected]}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.hint}>{t("reportIssue.roadHint")}</Text>

        <InputField
          label={t("reportIssue.houseLabel")}
          placeholder={t("reportIssue.housePlaceholder")}
          value={houseNumber}
          onChangeText={setHouseNumber}
          style={{ marginTop: 8 }}
        />

        <Button
          title={t("reportIssue.mapConfirm")}
          variant="mint"
          onPress={handleConfirm}
          disabled={!cell}
          style={{ marginTop: 20 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, paddingBottom: 60 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 26 },
  backButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 19, fontFamily: fonts.extrabold, color: colors.white },
  subtitle: { fontSize: 12, fontFamily: fonts.medium, color: colors.muted, marginTop: 3 },
  sectionLabel: { fontSize: 12.5, fontFamily: fonts.bold, color: colors.mint, marginBottom: 12, marginTop: 6 },
  optionsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 4 },
  option: {
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.pill,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  optionSelected: { backgroundColor: colors.mint, borderColor: colors.mint },
  optionText: { fontSize: 12.5, fontFamily: fonts.bold, color: colors.muted },
  optionTextSelected: { color: colors.navy },
  hint: { fontSize: 11, fontFamily: fonts.medium, color: colors.mutedLight, marginTop: 8, marginBottom: 18 },
});
