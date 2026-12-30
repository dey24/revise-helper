import { useTheme } from "@/providers/ThemeProvider";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

/**
 * Animated launch screen:
 * 1. Book slides up to the center
 * 2. Book opens and pages flip quickly
 * 3. Book fades out as the brain appears
 * 4. Brain lights up in a warm amber-gold glow
 */
export default function LaunchScreen() {
  const { resolvedScheme } = useTheme();
  const isDark = resolvedScheme === "dark";

  const colors = {
    bg: isDark ? "#0B0F19" : "#F8FAFC",
    surface: isDark ? "#131A2A" : "#FFFFFF",
    surfaceElevated: isDark ? "#1C253B" : "#F1F5F9",
    border: isDark ? "#263147" : "#CBD5E1",
    textPrimary: isDark ? "#F8FAFC" : "#0F172A",
    textSecondary: isDark ? "#94A3B8" : "#475569",
    line: isDark ? "rgba(148,163,184,0.35)" : "rgba(100,116,139,0.3)",
    spine: isDark ? "#818CF8" : "#4F46E5",
  };

  // Brand & footer fade
  const brandOpacity = useSharedValue(0);
  const footerOpacity = useSharedValue(0);

  // Book animation values
  const bookTranslateY = useSharedValue(160);
  const bookOpacity = useSharedValue(0);
  const bookScale = useSharedValue(0.9);
  const leftCoverAngle = useSharedValue(0);
  const rightCoverAngle = useSharedValue(0);

  // Page turn values (3 quick pages)
  const page1Turn = useSharedValue(0);
  const page2Turn = useSharedValue(0);
  const page3Turn = useSharedValue(0);

  // Brain animation values
  const brainOpacity = useSharedValue(0);
  const brainScale = useSharedValue(0.82);
  const brainGlow = useSharedValue(0);

  useEffect(() => {
    const easeOut = Easing.out(Easing.cubic);
    const easeInOut = Easing.inOut(Easing.cubic);

    // 1. Brand & footer fade in
    brandOpacity.value = withTiming(1, { duration: 600, easing: easeOut });
    footerOpacity.value = withDelay(
      400,
      withTiming(1, { duration: 600, easing: easeOut })
    );

    // 2. Book slides up to the middle
    bookOpacity.value = withTiming(1, { duration: 350, easing: easeOut });
    bookTranslateY.value = withTiming(0, { duration: 550, easing: easeOut });
    bookScale.value = withTiming(1, { duration: 550, easing: easeOut });

    // 3. Book opens up
    leftCoverAngle.value = withDelay(
      550,
      withTiming(-28, { duration: 420, easing: easeInOut })
    );
    rightCoverAngle.value = withDelay(
      550,
      withTiming(28, { duration: 420, easing: easeInOut })
    );

    // 4. Pages quickly turn (right to left)
    page1Turn.value = withDelay(
      980,
      withTiming(1, { duration: 180, easing: easeInOut })
    );
    page2Turn.value = withDelay(
      1140,
      withTiming(1, { duration: 180, easing: easeInOut })
    );
    page3Turn.value = withDelay(
      1300,
      withTiming(1, { duration: 180, easing: easeInOut })
    );

    // 5. Book fades away
    bookOpacity.value = withDelay(
      1600,
      withTiming(0, { duration: 380, easing: easeOut })
    );
    bookScale.value = withDelay(
      1600,
      withTiming(0.9, { duration: 380, easing: easeOut })
    );

    // 6. Brain appears in place of the book
    brainOpacity.value = withDelay(
      1850,
      withTiming(1, { duration: 420, easing: easeOut })
    );
    brainScale.value = withDelay(
      1850,
      withTiming(1, { duration: 450, easing: easeOut })
    );

    // 7. Brain lights up in warm light color
    brainGlow.value = withDelay(
      2250,
      withSequence(
        withTiming(1, { duration: 550, easing: easeOut }),
        withTiming(0.85, { duration: 400, easing: easeInOut })
      )
    );

    // 8. Navigate to onboarding (dev mode: clear onboarded flag on reload)
    const timer = setTimeout(async () => {
      try {
        // TODO: Remove this dev reset once backend auth/onboarding is wired
        // await SecureStore.deleteItemAsync("revise_helper_onboarded");
        const onboarded = await SecureStore.getItemAsync("revise_helper_onboarded");
        router.replace((onboarded === "true" ? "/(tabs)" : "/onboarding") as never);
      } catch {
        router.replace("/onboarding");
      }
    }, 3300);

    return () => clearTimeout(timer);
  }, [
    bookOpacity,
    bookScale,
    bookTranslateY,
    brainGlow,
    brainOpacity,
    brainScale,
    brandOpacity,
    footerOpacity,
    leftCoverAngle,
    page1Turn,
    page2Turn,
    page3Turn,
    rightCoverAngle,
  ]);

  const brandStyle = useAnimatedStyle(() => ({
    opacity: brandOpacity.value,
  }));

  const footerStyle = useAnimatedStyle(() => ({
    opacity: footerOpacity.value,
  }));

  const bookContainerStyle = useAnimatedStyle(() => ({
    opacity: bookOpacity.value,
    transform: [
      { translateY: bookTranslateY.value },
      { scale: bookScale.value },
    ],
  }));

  const leftCoverStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 600 },
      { rotateY: `${leftCoverAngle.value}deg` },
    ],
  }));

  const rightCoverStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 600 },
      { rotateY: `${rightCoverAngle.value}deg` },
    ],
  }));

  const makePageStyle = (progress: SharedValue<number>) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useAnimatedStyle(() => ({
      opacity: progress.value > 0.05 && progress.value < 0.95 ? 1 : 0,
      transform: [
        { perspective: 600 },
        { translateX: -progress.value * 44 },
        { rotateY: `${-progress.value * 160}deg` },
      ],
    }));

  const page1Style = makePageStyle(page1Turn);
  const page2Style = makePageStyle(page2Turn);
  const page3Style = makePageStyle(page3Turn);

  const brainContainerStyle = useAnimatedStyle(() => ({
    opacity: brainOpacity.value,
    transform: [{ scale: brainScale.value }],
  }));

  const warmGlowStyle = useAnimatedStyle(() => ({
    opacity: brainGlow.value * 0.55,
    transform: [{ scale: 0.9 + brainGlow.value * 0.35 }],
  }));

  const brainLitStyle = useAnimatedStyle(() => ({
    opacity: brainGlow.value,
  }));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <View style={styles.container}>
        {/* Top middle: App Name */}
        <Animated.View style={[styles.brandWrap, brandStyle]}>
          <Text style={[styles.brandText, { color: colors.textPrimary }]}>
            Reviosss
          </Text>
        </Animated.View>

        {/* Center stage: Book -> Brain */}
        <View style={styles.stage}>
          {/* Book Illustration */}
          <Animated.View style={[styles.centeredAbs, bookContainerStyle]}>
            <View style={styles.bookRow}>
              {/* Left Page */}
              <Animated.View
                style={[
                  styles.pageLeft,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                  leftCoverStyle,
                ]}
              >
                <View style={[styles.textLine, { width: 48, backgroundColor: colors.line }]} />
                <View style={[styles.textLine, { width: 40, backgroundColor: colors.line }]} />
                <View style={[styles.textLine, { width: 54, backgroundColor: colors.line }]} />
                <View style={[styles.textLine, { width: 36, backgroundColor: colors.line }]} />
              </Animated.View>

              {/* Spine */}
              <View style={[styles.spine, { backgroundColor: colors.spine }]} />

              {/* Right Page */}
              <Animated.View
                style={[
                  styles.pageRight,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                  rightCoverStyle,
                ]}
              >
                <View style={[styles.textLine, { width: 48, backgroundColor: colors.line }]} />
                <View style={[styles.textLine, { width: 54, backgroundColor: colors.line }]} />
                <View style={[styles.textLine, { width: 40, backgroundColor: colors.line }]} />
                <View style={[styles.textLine, { width: 44, backgroundColor: colors.line }]} />
              </Animated.View>

              {/* Turning Pages */}
              <Animated.View
                style={[
                  styles.turningPage,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                  },
                  page1Style,
                ]}
              />
              <Animated.View
                style={[
                  styles.turningPage,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                  },
                  page2Style,
                ]}
              />
              <Animated.View
                style={[
                  styles.turningPage,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                  },
                  page3Style,
                ]}
              />
            </View>
          </Animated.View>

          {/* Brain Illustration */}
          <Animated.View style={[styles.centeredAbs, brainContainerStyle]}>
            {/* Warm light halo */}
            <Animated.View style={[styles.warmHalo, warmGlowStyle]} />

            {/* Base Brain */}
            <View style={styles.brainRow}>
              <View
                style={[
                  styles.hemisphereLeft,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={[styles.foldLine, { width: 32, backgroundColor: colors.line }]} />
                <View style={[styles.foldLine, { width: 24, backgroundColor: colors.line, alignSelf: "flex-end" }]} />
                <View style={[styles.foldLine, { width: 36, backgroundColor: colors.line }]} />
                <View style={[styles.foldLine, { width: 28, backgroundColor: colors.line, alignSelf: "flex-end" }]} />
              </View>
              <View
                style={[
                  styles.hemisphereRight,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={[styles.foldLine, { width: 32, backgroundColor: colors.line, alignSelf: "flex-end" }]} />
                <View style={[styles.foldLine, { width: 24, backgroundColor: colors.line }]} />
                <View style={[styles.foldLine, { width: 36, backgroundColor: colors.line, alignSelf: "flex-end" }]} />
                <View style={[styles.foldLine, { width: 28, backgroundColor: colors.line }]} />
              </View>
            </View>

            {/* Warm Lit Overlay */}
            <Animated.View style={[styles.brainRowAbs, brainLitStyle]}>
              <View style={[styles.hemisphereLeft, styles.hemisphereLit]}>
                <View style={[styles.foldLine, styles.foldLit, { width: 32 }]} />
                <View style={[styles.foldLine, styles.foldLit, { width: 24, alignSelf: "flex-end" }]} />
                <View style={[styles.foldLine, styles.foldLit, { width: 36 }]} />
                <View style={[styles.foldLine, styles.foldLit, { width: 28, alignSelf: "flex-end" }]} />
              </View>
              <View style={[styles.hemisphereRight, styles.hemisphereLit]}>
                <View style={[styles.foldLine, styles.foldLit, { width: 32, alignSelf: "flex-end" }]} />
                <View style={[styles.foldLine, styles.foldLit, { width: 24 }]} />
                <View style={[styles.foldLine, styles.foldLit, { width: 36, alignSelf: "flex-end" }]} />
                <View style={[styles.foldLine, styles.foldLit, { width: 28 }]} />
              </View>
            </Animated.View>
          </Animated.View>
        </View>

        {/* Bottom middle: Tagline */}
        <Animated.View style={[styles.footerWrap, footerStyle]}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Thoughtfully engineered.
          </Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  brandWrap: {
    alignItems: "center",
    paddingTop: 12,
  },
  brandText: {
    fontSize: 38,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  stage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  centeredAbs: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  bookRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  pageLeft: {
    height: 112,
    width: 80,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
    borderWidth: 1.5,
    justifyContent: "center",
    paddingHorizontal: 10,
    gap: 8,
  },
  pageRight: {
    height: 112,
    width: 80,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    borderWidth: 1.5,
    justifyContent: "center",
    paddingHorizontal: 10,
    gap: 8,
  },
  spine: {
    height: 112,
    width: 6,
    borderRadius: 999,
    zIndex: 10,
  },
  textLine: {
    height: 6,
    borderRadius: 999,
  },
  turningPage: {
    position: "absolute",
    right: 0,
    height: 106,
    width: 74,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    borderWidth: 1,
  },
  warmHalo: {
    position: "absolute",
    height: 150,
    width: 150,
    borderRadius: 75,
    backgroundColor: "#FBBF24",
    shadowColor: "#F59E0B",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 36,
  },
  brainRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  brainRowAbs: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  hemisphereLeft: {
    height: 96,
    width: 56,
    borderTopLeftRadius: 48,
    borderBottomLeftRadius: 48,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 12,
    borderWidth: 2,
    justifyContent: "space-evenly",
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  hemisphereRight: {
    height: 96,
    width: 56,
    borderTopRightRadius: 48,
    borderBottomRightRadius: 48,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 12,
    borderWidth: 2,
    justifyContent: "space-evenly",
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  hemisphereLit: {
    backgroundColor: "#FDE68A",
    borderColor: "#F59E0B",
  },
  foldLine: {
    height: 6,
    borderRadius: 999,
  },
  foldLit: {
    backgroundColor: "rgba(217, 119, 6, 0.55)",
  },
  footerWrap: {
    alignItems: "center",
    paddingBottom: 8,
  },
  footerText: {
    fontSize: 14,
    fontWeight: "500",
    letterSpacing: 0.4,
  },
});
