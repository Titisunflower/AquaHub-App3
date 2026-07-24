// src/screens/OnboardingCarouselScreen.js
import React, { useRef, useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, useWindowDimensions, TouchableOpacity, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedScrollHandler,
  interpolate,
  interpolateColor,
  Extrapolate,
  FadeIn,
} from "react-native-reanimated";
import Button from "../components/Button";
import { colors, radius, fonts } from "../theme/colors";

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);

const SLIDES = [
  {
    key: "report",
    icon: "camera",
    title: "Report water problems in seconds",
    subtitle: "Capture a photo, describe the issue, and send it straight to WASAC.",
  },
  {
    key: "track",
    icon: "pulse",
    title: "Track repairs in real time",
    subtitle: "Follow every update from submission to resolution with a clear timeline.",
  },
  {
    key: "manage",
    icon: "receipt",
    title: "Manage billing effortlessly",
    subtitle: "See bills, payment status, and service alerts in one easy place.",
  },
];

function Slide({ item, index, scrollX, width }) {
  const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(scrollX.value, inputRange, [0.72, 1, 0.72], Extrapolate.CLAMP) }],
    opacity: interpolate(scrollX.value, inputRange, [0.35, 1, 0.35], Extrapolate.CLAMP),
  }));

  return (
    <View style={[styles.slide, { width }]}>
      <Animated.View style={[styles.illoCircle, style]}>
        <Ionicons name={item.icon} size={62} color={colors.mint} />
      </Animated.View>
      <Animated.View entering={FadeIn.delay(120).duration(500)}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.subtitle}</Text>
      </Animated.View>
    </View>
  );
}

function Dot({ index, scrollX, width }) {
  const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
  const style = useAnimatedStyle(() => ({
    width: interpolate(scrollX.value, inputRange, [7, 24, 7], Extrapolate.CLAMP),
    backgroundColor: interpolateColor(scrollX.value, inputRange, [colors.border, colors.mint, colors.border]),
  }));
  return <Animated.View style={[styles.dot, style]} />;
}

export default function OnboardingCarouselScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const listRef = useRef(null);
  const scrollX = useSharedValue(0);
  const isLast = index === SLIDES.length - 1;

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  function goNext() {
    if (isLast) {
      navigation.replace("Welcome");
    } else {
      listRef.current?.scrollToIndex({ index: index + 1 });
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.skip} onPress={() => navigation.replace("Welcome")}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      <AnimatedFlatList
        ref={listRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.key}
        onScroll={onScroll}
        scrollEventThrottle={16}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item, index: i }) => <Slide item={item} index={i} scrollX={scrollX} width={width} />}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <Dot key={i} index={i} scrollX={scrollX} width={width} />
          ))}
        </View>
        <Button title={isLast ? "Get started" : "Next"} variant="mint" onPress={goNext} style={styles.nextButton} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  skip: { position: "absolute", top: 8, right: 20, zIndex: 10, padding: 10 },
  skipText: { color: colors.muted, fontSize: 14, fontFamily: fonts.bold },
  slide: { alignItems: "center", justifyContent: "center", paddingHorizontal: 32 },
  illoCircle: {
    width: 168,
    height: 168,
    borderRadius: 84,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 36,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  title: { fontSize: 23, fontFamily: fonts.extrabold, color: colors.white, textAlign: "center", marginBottom: 12, lineHeight: 31 },
  subtitle: { fontSize: 14, fontFamily: fonts.medium, color: colors.muted, textAlign: "center", maxWidth: 290, lineHeight: 21 },
  footer: { paddingHorizontal: 28, paddingBottom: 18, alignItems: "center" },
  dots: { flexDirection: "row", marginBottom: 24 },
  dot: { height: 7, borderRadius: 4, marginHorizontal: 4 },
  nextButton: { width: "100%" },
});
