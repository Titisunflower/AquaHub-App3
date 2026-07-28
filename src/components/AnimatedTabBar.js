// src/components/AnimatedTabBar.js
// Floating pill tab bar with a sliding mint indicator and a raised
// center "Report" action button — the signature navigation piece of the app.
import React, { useEffect, useState } from "react";
import { View, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import { colors, radius, shadow } from "../theme/colors";

const DEFAULT_ICONS = {
  Home: "home",
  MyReportsTab: "document-text",
  ReportIssueTab: "add",
  NotificationsTab: "notifications",
  ProfileTab: "person",
};

const DEFAULT_FAB_ROUTE = "ReportIssueTab";

export default function AnimatedTabBar({ state, navigation, icons = DEFAULT_ICONS, fabRoute = DEFAULT_FAB_ROUTE }) {
  const [barWidth, setBarWidth] = useState(0);
  const tabCount = state.routes.length;
  const tabWidth = barWidth / tabCount;
  const translateX = useSharedValue(0);
  const focusedRoute = state.routes[state.index]?.name;

  useEffect(() => {
    if (barWidth > 0) {
      translateX.value = withSpring(state.index * tabWidth, { damping: 18, stiffness: 210 });
    }
  }, [state.index, barWidth]);

  const indicatorStyle = useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }] }));

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <View style={styles.bar} onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}>
        {barWidth > 0 && focusedRoute !== fabRoute && (
          <Animated.View style={[styles.indicatorWrap, { width: tabWidth }, indicatorStyle]}>
            <View style={styles.indicatorPill} />
          </Animated.View>
        )}

        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const iconName = icons[route.name] || "ellipse";
          const isFab = route.name === fabRoute;

          function onPress() {
            const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
          }

          if (isFab) {
            return (
              <TouchableOpacity key={route.key} onPress={onPress} style={styles.fabSlot} activeOpacity={0.85}>
                <View style={[styles.fab, shadow.glow]}>
                  <Ionicons name="water" size={24} color={colors.navy} />
                </View>
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity key={route.key} onPress={onPress} style={styles.tab} activeOpacity={0.8}>
              <Ionicons
                name={isFocused ? iconName : `${iconName}-outline`}
                size={21}
                color={isFocused ? colors.navy : colors.muted}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: "absolute", left: 18, right: 18, bottom: Platform.OS === "ios" ? 34 : 20 },
  bar: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    height: 66,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.medium,
    overflow: "visible",
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", height: "100%" },
  fabSlot: { flex: 1, alignItems: "center", justifyContent: "center", height: "100%" },
  fab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -22,
    backgroundColor: colors.mint,
    borderWidth: 4,
    borderColor: colors.background,
  },
  indicatorWrap: { position: "absolute", height: "100%", left: 0, top: 0 },
  indicatorPill: { flex: 1, margin: 8, borderRadius: radius.pill, backgroundColor: colors.mint },
});
