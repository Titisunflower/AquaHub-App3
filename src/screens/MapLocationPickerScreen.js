import React, { useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Platform } from "react-native";
import MapView, { Marker, UrlTile, PROVIDER_DEFAULT } from "react-native-maps";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import Button from "../components/Button";
import { useLanguage } from "../context/LanguageContext";
import { colors, radius, fonts } from "../theme/colors";

// Kimisagara Sector, Nyarugenge District, Kigali — real coordinates.
const KIMISAGARA_REGION = {
  latitude: -1.9511170,
  longitude: 30.0452773,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

export default function MapLocationPickerScreen({ navigation, route }) {
  const { t } = useLanguage();
  const onConfirm = route.params?.onConfirm;
  const [marker, setMarker] = useState(KIMISAGARA_REGION);
  const [address, setAddress] = useState("");
  const [resolving, setResolving] = useState(false);

  async function resolveAddress(coords) {
    setResolving(true);
    try {
      const [place] = await Location.reverseGeocodeAsync(coords);
      if (place) {
        const parts = [place.name, place.street, place.district || place.subregion, place.city].filter(Boolean);
        setAddress([...new Set(parts)].join(", "));
      } else {
        setAddress(`${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`);
      }
    } catch (e) {
      setAddress(`${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`);
    } finally {
      setResolving(false);
    }
  }

  function handleMapPress(e) {
    const coords = e.nativeEvent.coordinate;
    setMarker({ ...marker, ...coords });
    resolveAddress(coords);
  }

  function handleConfirm() {
    onConfirm?.(address || `${marker.latitude.toFixed(5)}, ${marker.longitude.toFixed(5)}`);
    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={KIMISAGARA_REGION}
        onPress={handleMapPress}
      >
        {Platform.OS === "android" && (
          <UrlTile urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maximumZ={19} />
        )}
        <Marker
          coordinate={marker}
          draggable
          onDragEnd={(e) => {
            const coords = e.nativeEvent.coordinate;
            setMarker({ ...marker, ...coords });
            resolveAddress(coords);
          }}
        />
      </MapView>

      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={18} color={colors.white} />
      </TouchableOpacity>

      <View style={styles.bottomCard}>
        <Text style={styles.hint}>{t("reportIssue.mapHint")}</Text>
        <Text style={styles.address} numberOfLines={2}>
          {resolving ? t("reportIssue.locating") : address || t("reportIssue.mapTapPrompt")}
        </Text>
        <Button title={t("reportIssue.mapConfirm")} variant="mint" onPress={handleConfirm} disabled={!address} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  map: { flex: 1 },
  backButton: {
    position: "absolute", top: 54, left: 20, width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.surface, alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: colors.border,
  },
  bottomCard: {
    backgroundColor: colors.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl,
    padding: 20, paddingBottom: 28, borderTopWidth: 1, borderColor: colors.border,
  },
  hint: { fontSize: 11.5, fontFamily: fonts.bold, color: colors.mint, textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 8 },
  address: { fontSize: 14.5, fontFamily: fonts.bold, color: colors.white, marginBottom: 16, lineHeight: 20, minHeight: 40 },
});
