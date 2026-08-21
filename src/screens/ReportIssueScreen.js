// src/screens/ReportIssueScreen.js
import React, { useRef, useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Image, Alert, TouchableOpacity } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import InputField from "../components/InputField";
import Button from "../components/Button";
import SuccessOverlay from "../components/SuccessOverlay";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { createReport } from "../firebase/reportsService";
import { uploadReportPhoto } from "../services/cloudinaryService";
import { searchPlaces } from "../services/locationSearch";
import { isReportFormValid } from "../utils/validateReportForm";
import { colors, radius, fonts } from "../theme/colors";

export default function ReportIssueScreen({ navigation, route }) {
  const showBack = route?.name === "ReportIssue";
  const { user } = useAuth();
  const { t } = useLanguage();
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [photoUri, setPhotoUri] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [locating, setLocating] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const searchTimer = useRef(null);

  function onLocationChange(text) {
    setLocation(text);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (text.trim().length < 3) {
      setSearchResults([]);
      return;
    }
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await searchPlaces(text);
        setSearchResults(results);
      } catch (error) {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 500);
  }

  function pickSearchResult(result) {
    setLocation(result.label);
    setSearchResults([]);
  }

  function openMapPicker() {
    navigation.navigate("MapLocationPicker", {
      onConfirm: (address) => {
        setLocation(address);
        setSearchResults([]);
      },
    });
  }

  function openCellRoadPicker() {
    navigation.navigate("CellRoadPicker", {
      onConfirm: (address) => {
        setLocation(address);
        setSearchResults([]);
      },
    });
  }

  async function useMyLocation() {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(t("reportIssue.locationPermissionTitle"), t("reportIssue.locationPermissionMessage"));
      return;
    }
    setLocating(true);
    try {
      const position = await Location.getCurrentPositionAsync({});
      const [place] = await Location.reverseGeocodeAsync({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      if (place) {
        const parts = [place.name, place.street, place.district || place.subregion, place.city].filter(Boolean);
        setLocation([...new Set(parts)].join(", "));
      } else {
        setLocation(`${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}`);
      }
      setSearchResults([]);
    } catch (error) {
      Alert.alert(t("reportIssue.locationErrorTitle"), t("reportIssue.locationErrorMessage"));
    } finally {
      setLocating(false);
    }
  }

  async function pickFromGallery() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(t("reportIssue.permissionNeededTitle"), t("reportIssue.permissionPhotos"));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.6, allowsEditing: true });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  }

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(t("reportIssue.permissionNeededTitle"), t("reportIssue.permissionCamera"));
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.6, allowsEditing: true });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  }

  async function handleSubmit() {
    if (!isReportFormValid({ title, location })) {
      Alert.alert(t("reportIssue.missingInfoTitle"), t("reportIssue.missingInfoMessage"));
      return;
    }
    setSubmitting(true);
    try {
      let photoUrl = null;
      if (photoUri) {
        photoUrl = await uploadReportPhoto(photoUri, user.uid);
      }
      await createReport({ userId: user.uid, title, description, location, photoUrl });
      setTitle("");
      setLocation("");
      setDescription("");
      setPhotoUri(null);
      setShowSuccess(true);
    } catch (error) {
      Alert.alert(t("reportIssue.errorTitle"), error.message || t("signup.errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeIn.duration(400)} style={styles.headerRow}>
          {showBack ? (
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={18} color={colors.white} />
            </TouchableOpacity>
          ) : null}
          <View>
            <Text style={styles.title}>{t("reportIssue.title")}</Text>
            <Text style={styles.subtitle}>{t("reportIssue.subtitle")}</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          <InputField label={t("reportIssue.whatLabel")} placeholder={t("reportIssue.whatPlaceholder")} value={title} onChangeText={setTitle} />
          <InputField
            label={t("reportIssue.locationLabel")}
            placeholder={t("reportIssue.locationSearchPlaceholder")}
            value={location}
            onChangeText={onLocationChange}
          />
          {searching ? (
            <Text style={styles.locationHint}>{t("reportIssue.searchingLocations")}</Text>
          ) : searchResults.length > 0 ? (
            <View style={styles.resultsBox}>
              {searchResults.map((result) => (
                <TouchableOpacity
                  key={result.id}
                  style={styles.resultRow}
                  onPress={() => pickSearchResult(result)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="location-outline" size={14} color={colors.mint} />
                  <Text style={styles.resultText} numberOfLines={2}>{result.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
          <View style={styles.locationActionsRow}>
            <TouchableOpacity style={styles.locationButton} onPress={useMyLocation} disabled={locating} activeOpacity={0.7}>
              <Ionicons name="locate-outline" size={15} color={colors.mint} />
              <Text style={styles.locationButtonText}>
                {locating ? t("reportIssue.locating") : t("reportIssue.useMyLocation")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.locationButton} onPress={openMapPicker} activeOpacity={0.7}>
              <Ionicons name="map-outline" size={15} color={colors.mint} />
              <Text style={styles.locationButtonText}>{t("reportIssue.chooseOnMap")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.locationButton} onPress={openCellRoadPicker} activeOpacity={0.7}>
              <Ionicons name="list-outline" size={15} color={colors.mint} />
              <Text style={styles.locationButtonText}>{t("reportIssue.pickCellRoad")}</Text>
            </TouchableOpacity>
          </View>
          <InputField
            label={t("reportIssue.descriptionLabel")}
            placeholder={t("reportIssue.descriptionPlaceholder")}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            style={{ marginBottom: 8 }}
          />

          <Text style={styles.photoLabel}>{t("reportIssue.photoLabel")}</Text>
          {photoUri ? (
            <Animated.View entering={FadeIn.duration(300)} style={styles.photoPreviewWrap}>
              <Image source={{ uri: photoUri }} style={styles.photoPreview} />
              <TouchableOpacity style={styles.removePhoto} onPress={() => setPhotoUri(null)}>
                <Ionicons name="close" size={16} color={colors.white} />
              </TouchableOpacity>
            </Animated.View>
          ) : (
            <View style={styles.photoButtonsRow}>
              <TouchableOpacity style={styles.photoButton} onPress={takePhoto} activeOpacity={0.75}>
                <View style={styles.photoIconWrap}>
                  <Ionicons name="camera-outline" size={20} color={colors.mint} />
                </View>
                <Text style={styles.photoButtonText}>{t("reportIssue.takePhoto")}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.photoButton} onPress={pickFromGallery} activeOpacity={0.75}>
                <View style={styles.photoIconWrap}>
                  <Ionicons name="images-outline" size={20} color={colors.blue} />
                </View>
                <Text style={styles.photoButtonText}>{t("reportIssue.choosePhoto")}</Text>
              </TouchableOpacity>
            </View>
          )}

          <Button title={t("reportIssue.submit")} variant="mint" onPress={handleSubmit} loading={submitting} style={{ marginTop: 28 }} />
        </Animated.View>
      </ScrollView>

      <SuccessOverlay
        visible={showSuccess}
        title={t("reportIssue.successTitle")}
        message={t("reportIssue.successMessage")}
        buttonLabel={t("reportIssue.successButton")}
        onDone={() => {
          setShowSuccess(false);
          navigation.navigate("MyReports");
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 20, paddingBottom: 140 },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 22, gap: 14 },
  backButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 21, fontFamily: fonts.extrabold, color: colors.white },
  subtitle: { fontSize: 12.5, fontFamily: fonts.medium, color: colors.muted, marginTop: 3 },
  locationActionsRow: {
    flexDirection: "row", flexWrap: "wrap", marginTop: -12, marginBottom: 18, gap: 14,
  },
  locationButton: {
    flexDirection: "row", alignItems: "center", gap: 6,
  },
  locationButtonText: { color: colors.mint, fontFamily: fonts.bold, fontSize: 12 },
  locationHint: { color: colors.muted, fontFamily: fonts.medium, fontSize: 11.5, marginTop: -14, marginBottom: 14 },
  resultsBox: {
    backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    marginTop: -14, marginBottom: 14, overflow: "hidden",
  },
  resultRow: {
    flexDirection: "row", alignItems: "flex-start", gap: 8, paddingHorizontal: 12, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  resultText: { flex: 1, color: colors.white, fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 17 },
  photoLabel: { fontSize: 13, fontFamily: fonts.bold, color: colors.mint, marginBottom: 12 },
  photoButtonsRow: { flexDirection: "row", justifyContent: "space-between" },
  photoButton: {
    flex: 1, alignItems: "center", justifyContent: "center",
    borderRadius: radius.lg, paddingVertical: 20, marginRight: 10, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border,
  },
  photoIconWrap: {
    width: 40, height: 40, borderRadius: 14, backgroundColor: colors.surfaceAlt,
    alignItems: "center", justifyContent: "center", marginBottom: 8,
  },
  photoButtonText: { color: colors.white, fontFamily: fonts.bold, fontSize: 12.5 },
  photoPreviewWrap: { position: "relative", alignSelf: "flex-start" },
  photoPreview: { width: 150, height: 150, borderRadius: radius.lg },
  removePhoto: {
    position: "absolute", top: -8, right: -8, backgroundColor: colors.danger,
    width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center",
  },
});
