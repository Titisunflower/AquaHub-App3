// src/screens/ReportIssueScreen.js
import React, { useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Image, Alert, TouchableOpacity } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import InputField from "../components/InputField";
import Button from "../components/Button";
import SuccessOverlay from "../components/SuccessOverlay";
import { useAuth } from "../context/AuthContext";
import { createReport } from "../firebase/reportsService";
import { uploadReportPhoto } from "../services/cloudinaryService";
import { colors, radius, fonts } from "../theme/colors";

export default function ReportIssueScreen({ navigation, route }) {
  const showBack = route?.name === "ReportIssue";
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [photoUri, setPhotoUri] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  async function pickFromGallery() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "AquaHub needs access to your photos to attach evidence.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.6, allowsEditing: true });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  }

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "AquaHub needs access to your camera to take a photo.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.6, allowsEditing: true });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  }

  async function handleSubmit() {
    if (!title || !location) {
      Alert.alert("Missing information", "Please give the issue a short title and a location.");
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
      Alert.alert("Could not submit report", error.message || "Please try again.");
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
            <Text style={styles.title}>Report an issue</Text>
            <Text style={styles.subtitle}>Tell WASAC what's wrong, where, and show a photo.</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          <InputField label="What's the issue?" placeholder="e.g. Burst pipe on the main road" value={title} onChangeText={setTitle} />
          <InputField label="Location" placeholder="e.g. KG 11 Ave, near Kicukiro market" value={location} onChangeText={setLocation} />
          <InputField
            label="Description (optional)"
            placeholder="Add any extra details that could help WASAC respond faster"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            style={{ marginBottom: 8 }}
          />

          <Text style={styles.photoLabel}>Photo evidence (optional)</Text>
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
                <Text style={styles.photoButtonText}>Take photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.photoButton} onPress={pickFromGallery} activeOpacity={0.75}>
                <View style={styles.photoIconWrap}>
                  <Ionicons name="images-outline" size={20} color={colors.blue} />
                </View>
                <Text style={styles.photoButtonText}>Choose photo</Text>
              </TouchableOpacity>
            </View>
          )}

          <Button title="Submit report" variant="mint" onPress={handleSubmit} loading={submitting} style={{ marginTop: 28 }} />
        </Animated.View>
      </ScrollView>

      <SuccessOverlay
        visible={showSuccess}
        title="Report submitted!"
        message="WASAC has been notified. Track progress anytime under My Reports."
        buttonLabel="View my reports"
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
