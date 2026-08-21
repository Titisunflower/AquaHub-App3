// src/navigation/AppNavigator.js
import React from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn } from "react-native-reanimated";

import { useAuth } from "../context/AuthContext";
import { colors } from "../theme/colors";
import AnimatedTabBar from "../components/AnimatedTabBar";

import OnboardingCarouselScreen from "../screens/OnboardingCarouselScreen";
import WelcomeScreen from "../screens/WelcomeScreen";
import LoginScreen from "../screens/LoginScreen";
import SignUpScreen from "../screens/SignUpScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen";

import CustomerDashboardScreen from "../screens/CustomerDashboardScreen";
import BillingScreen from "../screens/BillingScreen";
import PaymentScreen from "../screens/PaymentScreen";
import ReportIssueScreen from "../screens/ReportIssueScreen";
import MapLocationPickerScreen from "../screens/MapLocationPickerScreen";
import CellRoadPickerScreen from "../screens/CellRoadPickerScreen";
import MyReportsScreen from "../screens/MyReportsScreen";
import ReportDetailScreen from "../screens/ReportDetailScreen";
import NotificationsScreen from "../screens/NotificationsScreen";
import ProfileScreen from "../screens/ProfileScreen";

import AdminDashboardScreen from "../screens/AdminDashboardScreen";
import AdminReportDetailScreen from "../screens/AdminReportDetailScreen";
import AdminReportsScreen from "../screens/AdminReportsScreen";
import AdminSettingsScreen from "../screens/AdminSettingsScreen";
import AdminCustomersScreen from "../screens/AdminCustomersScreen";
import AdminCreateBillScreen from "../screens/AdminCreateBillScreen";

const ADMIN_ICONS = {
  AdminDashboardTab: "grid",
  AdminCustomersTab: "people",
  AdminReportsTab: "bar-chart",
  AdminSettingsTab: "settings",
};

const AuthStack = createNativeStackNavigator();
const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const screenOptions = { headerShown: false, animation: "slide_from_right" };

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background },
};

// ---------- Auth flow: shown when nobody is logged in ----------
function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={screenOptions}>
      <AuthStack.Screen name="Onboarding" component={OnboardingCarouselScreen} />
      <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="SignUp" component={SignUpScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthStack.Navigator>
  );
}

// ---------- Customer bottom tabs ----------
function CustomerTabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <AnimatedTabBar {...props} />}
    >
      <Tab.Screen name="Home" component={CustomerDashboardScreen} />
      <Tab.Screen name="MyReportsTab" component={MyReportsScreen} />
      <Tab.Screen name="ReportIssueTab" component={ReportIssueScreen} />
      <Tab.Screen name="NotificationsTab" component={NotificationsScreen} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// ---------- Customer stack: tabs + screens pushed on top (billing, report detail) ----------
function CustomerNavigator() {
  return (
    <RootStack.Navigator screenOptions={screenOptions}>
      <RootStack.Screen name="CustomerTabs" component={CustomerTabs} />
      <RootStack.Screen name="Billing" component={BillingScreen} />
      <RootStack.Screen name="Payment" component={PaymentScreen} />
      <RootStack.Screen name="ReportIssue" component={ReportIssueScreen} />
      <RootStack.Screen name="MapLocationPicker" component={MapLocationPickerScreen} />
      <RootStack.Screen name="CellRoadPicker" component={CellRoadPickerScreen} />
      <RootStack.Screen name="MyReports" component={MyReportsScreen} />
      <RootStack.Screen name="ReportDetail" component={ReportDetailScreen} />
      <RootStack.Screen name="Profile" component={ProfileScreen} />
    </RootStack.Navigator>
  );
}

// ---------- Admin bottom tabs ----------
function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <AnimatedTabBar {...props} icons={ADMIN_ICONS} fabRoute={null} />}
    >
      <Tab.Screen name="AdminDashboardTab" component={AdminDashboardScreen} />
      <Tab.Screen name="AdminCustomersTab" component={AdminCustomersScreen} />
      <Tab.Screen name="AdminReportsTab" component={AdminReportsScreen} />
      <Tab.Screen name="AdminSettingsTab" component={AdminSettingsScreen} />
    </Tab.Navigator>
  );
}

// ---------- Admin stack: tabs + report detail / create-bill pushed on top ----------
function AdminNavigator() {
  return (
    <RootStack.Navigator screenOptions={screenOptions}>
      <RootStack.Screen name="AdminTabs" component={AdminTabs} />
      <RootStack.Screen name="AdminReportDetail" component={AdminReportDetailScreen} />
      <RootStack.Screen name="AdminCreateBill" component={AdminCreateBillScreen} />
    </RootStack.Navigator>
  );
}

export default function AppNavigator() {
  const { user, profile, initializing } = useAuth();

  if (initializing) {
    return (
      <Animated.View entering={FadeIn.duration(300)} style={{ flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" }}>
        <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: colors.surfaceAlt, alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
          <Ionicons name="water" size={30} color={colors.mint} />
        </View>
        <ActivityIndicator color={colors.mint} />
      </Animated.View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {!user ? (
        <AuthNavigator />
      ) : profile?.role === "admin" ? (
        <AdminNavigator />
      ) : (
        <CustomerNavigator />
      )}
    </NavigationContainer>
  );
}
