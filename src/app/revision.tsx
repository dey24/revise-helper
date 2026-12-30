import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import Animated, {
  Easing,
  FadeIn,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/providers/ThemeProvider";

interface FlashcardItem {
  id: string;
  deckId: string;
  deckTitle: string;
  subject: string;
  question: string;
  answer: string;
}

const SAMPLE_CARDS: FlashcardItem[] = [
  {
    id: "c1",
    deckId: "1",
    deckTitle: "Human Physiology — Respiration",
    subject: "Biology",
    question: "What is the normal tidal volume (TV) in a healthy adult?",
    answer: "Approximately 500 mL per breath (6000–8000 mL/min).",
  },
  {
    id: "c2",
    deckId: "1",
    deckTitle: "Human Physiology — Respiration",
    subject: "Biology",
    question: "Which enzyme catalyzes CO₂ + H₂O ⇌ H₂CO₃ in RBCs?",
    answer: "Carbonic anhydrase (one of the fastest enzymes known).",
  },
  {
    id: "c3",
    deckId: "2",
    deckTitle: "Electrostatics & Gauss Law",
    subject: "Physics",
    question:
      "What is the electric field inside a uniformly charged hollow sphere?",
    answer: "Zero everywhere inside the cavity (by Gauss's Law).",
  },
  {
    id: "c4",
    deckId: "2",
    deckTitle: "Electrostatics & Gauss Law",
    subject: "Physics",
    question: "State the SI unit of electric flux.",
    answer: "N·m²/C (or V·m).",
  },
  {
    id: "c5",
    deckId: "3",
    deckTitle: "Chemical Bonding & VSEPR",
    subject: "Chemistry",
    question: "What is the geometry and bond angle of SF₆?",
    answer: "Octahedral geometry with 90° bond angles (sp³d² hybridization).",
  },
];

export default function RevisionScreen() {
  const { deckId } = useLocalSearchParams<{ deckId?: string }>();
  const { resolvedScheme } = useTheme();
  const isDark = resolvedScheme === "dark";

  const queue = useMemo(() => {
    if (deckId) {
      return SAMPLE_CARDS.filter((c) => c.deckId === deckId);
    }
    return [...SAMPLE_CARDS].sort((a, b) => a.deckId.localeCompare(b.deckId));
  }, [deckId]);

  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);

  // 3D Flip & Exit animation shared values
  const flipProgress = useSharedValue(0);
  const exitX = useSharedValue(0);
  const exitRotate = useSharedValue(0);
  const exitOpacity = useSharedValue(1);

  const colors = {
    bg: isDark ? "#0B0F19" : "#F8FAFC",
    surface: isDark ? "#131A2A" : "#FFFFFF",
    surfaceBack2: isDark ? "#192236" : "#F1F5F9",
    surfaceBack3: isDark ? "#1F2A42" : "#E2E8F0",
    border: isDark ? "#263147" : "#E2E8F0",
    textPrimary: isDark ? "#F8FAFC" : "#0F172A",
    textSecondary: isDark ? "#94A3B8" : "#475569",
    textMuted: isDark ? "#64748B" : "#94A3B8",
    primary: isDark ? "#818CF8" : "#4F46E5",
    primaryBg: isDark ? "rgba(129, 140, 248, 0.14)" : "rgba(79, 70, 229, 0.08)",
    primaryFg: isDark ? "#0B0F19" : "#FFFFFF",
    danger: isDark ? "#F87171" : "#EF4444",
    warning: isDark ? "#FBBF24" : "#F59E0B",
    success: isDark ? "#34D399" : "#10B981",
  };

  const currentCard = queue[index];
  const remaining = queue.length - index;

  const frontFlipStyle = useAnimatedStyle(() => ({
    backfaceVisibility: "hidden",
    transform: [
      { perspective: 1200 },
      { rotateY: `${flipProgress.value * 180}deg` },
    ],
  }));

  const backFlipStyle = useAnimatedStyle(() => ({
    backfaceVisibility: "hidden",
    transform: [
      { perspective: 1200 },
      { rotateY: `${180 + flipProgress.value * 180}deg` },
    ],
  }));

  const topCardExitStyle = useAnimatedStyle(() => ({
    opacity: exitOpacity.value,
    transform: [
      { translateX: exitX.value },
      { rotateZ: `${exitRotate.value}deg` },
    ],
  }));

  const handleFlip = () => {
    if (isAnimatingOut) return;
    const next = !revealed;
    setRevealed(next);
    flipProgress.value = withTiming(next ? 1 : 0, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
  };

  const advanceCard = () => {
    flipProgress.value = 0;
    exitX.value = 0;
    exitRotate.value = 0;
    exitOpacity.value = 1;
    setRevealed(false);
    setIsAnimatingOut(false);

    if (index + 1 < queue.length) {
      setIndex((i) => i + 1);
    } else {
      setCompleted(true);
    }
  };

  const handleRate = () => {
    if (isAnimatingOut) return;
    setIsAnimatingOut(true);

    // Fluid fly-out to the left
    exitX.value = withTiming(-420, {
      duration: 280,
      easing: Easing.in(Easing.cubic),
    });
    exitRotate.value = withTiming(-10, {
      duration: 280,
      easing: Easing.in(Easing.cubic),
    });
    exitOpacity.value = withTiming(
      0,
      { duration: 240, easing: Easing.out(Easing.quad) },
      (finished) => {
        if (finished) {
          runOnJS(advanceCard)();
        }
      }
    );
  };

  if (completed || !currentCard) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
        <View style={styles.doneContainer}>
          <View
            style={[styles.doneBadge, { backgroundColor: colors.primaryBg }]}
          >
            <Text style={{ fontSize: 32, color: colors.primary }}>✓</Text>
          </View>
          <Text style={[styles.doneTitle, { color: colors.textPrimary }]}>
            Session Complete
          </Text>
          <Text style={[styles.doneSub, { color: colors.textSecondary }]}>
            You reviewed {queue.length} {queue.length === 1 ? "card" : "cards"}.
            Your next review dates are updated.
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={[styles.doneBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.doneBtnText, { color: colors.primaryFg }]}>
              Back to Dashboard
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={[styles.closeText, { color: colors.textSecondary }]}>
            Close
          </Text>
        </Pressable>

        <View
          style={[styles.deckPill, { backgroundColor: colors.primaryBg }]}
        >
          <Text
            numberOfLines={1}
            style={[styles.deckPillText, { color: colors.primary }]}
          >
            {currentCard.subject} • {currentCard.deckTitle}
          </Text>
        </View>

        <Text style={[styles.counter, { color: colors.textMuted }]}>
          {index + 1}/{queue.length}
        </Text>
      </View>

      {/* Dynamic 3-Card Stack */}
      <View style={styles.cardStage}>
        <View style={styles.stackContainer}>
          {/* 3rd Card (visible when 3+ cards remain) */}
          {remaining >= 3 && (
            <View
              style={[
                styles.stackCard,
                styles.backCard3,
                {
                  backgroundColor: colors.surfaceBack3,
                  borderColor: colors.border,
                },
              ]}
            />
          )}

          {/* 2nd Card (visible when 2+ cards remain) */}
          {remaining >= 2 && (
            <View
              style={[
                styles.stackCard,
                styles.backCard2,
                {
                  backgroundColor: colors.surfaceBack2,
                  borderColor: colors.border,
                },
              ]}
            />
          )}

          {/* Top Interactive Card (3D Flip + Fluid Exit) */}
          <Animated.View style={[styles.topCardWrap, topCardExitStyle]}>
            <Pressable onPress={handleFlip} style={styles.flipPressable}>
              {/* Front Face (Question) */}
              <Animated.View
                style={[
                  styles.flashcard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                  frontFlipStyle,
                ]}
              >
                <Text style={[styles.cardLabel, { color: colors.primary }]}>
                  QUESTION
                </Text>
                <Text style={[styles.cardText, { color: colors.textPrimary }]}>
                  {currentCard.question}
                </Text>
                <Text style={[styles.tapHint, { color: colors.textMuted }]}>
                  Tap card to flip
                </Text>
              </Animated.View>

              {/* Back Face (Answer) */}
              <Animated.View
                style={[
                  styles.flashcard,
                  styles.cardBackFace,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.primary,
                  },
                  backFlipStyle,
                ]}
              >
                <Text style={[styles.cardLabel, { color: colors.success }]}>
                  ANSWER
                </Text>
                <Text style={[styles.cardText, { color: colors.textPrimary }]}>
                  {currentCard.answer}
                </Text>
              </Animated.View>
            </Pressable>
          </Animated.View>
        </View>
      </View>

      {/* Bottom Controls */}
      <View style={styles.bottomBar}>
        {!revealed ? (
          <Pressable
            onPress={handleFlip}
            style={[styles.revealBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.revealText, { color: colors.primaryFg }]}>
              Show Answer
            </Text>
          </Pressable>
        ) : (
          <Animated.View entering={FadeIn.duration(200)} style={styles.ratingRow}>
            {[
              { label: "Again", sub: "1m", color: colors.danger },
              { label: "Hard", sub: "6m", color: colors.warning },
              { label: "Good", sub: "1d", color: colors.primary },
              { label: "Easy", sub: "4d", color: colors.success },
            ].map((btn) => (
              <Pressable
                key={btn.label}
                onPress={handleRate}
                style={[
                  styles.rateBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: btn.color,
                  },
                ]}
              >
                <Text style={[styles.rateLabel, { color: btn.color }]}>
                  {btn.label}
                </Text>
                <Text style={[styles.rateSub, { color: colors.textMuted }]}>
                  {btn.sub}
                </Text>
              </Pressable>
            ))}
          </Animated.View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 12,
  },
  closeText: { fontSize: 15, fontWeight: "600" },
  deckPill: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    alignItems: "center",
  },
  deckPillText: { fontSize: 12, fontWeight: "700" },
  counter: { fontSize: 13, fontWeight: "600" },
  cardStage: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  stackContainer: {
    height: 340,
    width: "100%",
    position: "relative",
  },
  stackCard: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 24,
    borderWidth: 1.5,
  },
  backCard2: {
    transform: [{ translateX: 10 }, { translateY: 6 }, { scale: 0.97 }],
    opacity: 0.65,
    zIndex: 2,
  },
  backCard3: {
    transform: [{ translateX: 20 }, { translateY: 12 }, { scale: 0.94 }],
    opacity: 0.35,
    zIndex: 1,
  },
  topCardWrap: {
    flex: 1,
    zIndex: 3,
  },
  flipPressable: {
    flex: 1,
  },
  flashcard: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 28,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  cardBackFace: {
    position: "absolute",
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  cardText: {
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 28,
    textAlign: "center",
  },
  tapHint: {
    fontSize: 13,
    marginTop: 8,
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  revealBtn: {
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  revealText: { fontSize: 16, fontWeight: "700" },
  ratingRow: {
    flexDirection: "row",
    gap: 8,
  },
  rateBtn: {
    flex: 1,
    height: 56,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  rateLabel: { fontSize: 14, fontWeight: "700" },
  rateSub: { fontSize: 11, fontWeight: "500" },
  doneContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 12,
  },
  doneBadge: {
    height: 72,
    width: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  doneTitle: { fontSize: 26, fontWeight: "700" },
  doneSub: { fontSize: 15, textAlign: "center", lineHeight: 22 },
  doneBtn: {
    marginTop: 16,
    height: 52,
    paddingHorizontal: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  doneBtnText: { fontSize: 15, fontWeight: "700" },
});
