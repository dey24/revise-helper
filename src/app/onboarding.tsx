import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import Animated, {
  FadeInRight,
  FadeOutLeft,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/providers/ThemeProvider";

const TOTAL_STEPS = 5;

const EXAMS = [
  {
    id: "NEET",
    title: "NEET",
    subtitle: "Biology, Physics, Chemistry",
    subjects: ["Biology", "Physics", "Chemistry"],
  },
  {
    id: "JEE",
    title: "JEE",
    subtitle: "Mathematics, Physics, Chemistry",
    subjects: ["Mathematics", "Physics", "Chemistry"],
  },
  {
    id: "CAT",
    title: "CAT",
    subtitle: "Quant, VARC, DILR",
    subjects: ["Quantitative Aptitude", "VARC", "DILR"],
  },
  {
    id: "GENERAL",
    title: "General Study",
    subtitle: "Flexible subjects & custom topics",
    subjects: ["Computer Science", "Economics", "History", "Languages"],
  },
] as const;

const DAILY_GOALS = [10, 20, 30, 50];

/**
 * Multi-step onboarding flow for new users with fluid Reanimated transitions.
 */
export default function OnboardingScreen() {
  const { resolvedScheme } = useTheme();
  const isDark = resolvedScheme === "dark";

  const [step, setStep] = useState(1);
  const [authMethod, setAuthMethod] = useState<"google" | "guest" | null>(null);
  const [fullName, setFullName] = useState("");
  const [selectedExamId, setSelectedExamId] = useState<string>("NEET");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([
    "Biology",
    "Physics",
  ]);
  const [dailyGoal, setDailyGoal] = useState<number>(20);
  const [isCompleting, setIsCompleting] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const shakeX = useSharedValue(0);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const handleNameChange = (text: string) => {
    setFullName(text);
    const hasInvalid = /[^a-zA-Z\s]/.test(text);
    if (hasInvalid) {
      setNameError("Only alphabets are allowed");
      shakeX.value = withSequence(
        withTiming(-8, { duration: 45 }),
        withTiming(8, { duration: 45 }),
        withTiming(-6, { duration: 45 }),
        withTiming(6, { duration: 45 }),
        withTiming(0, { duration: 45 })
      );
    } else {
      setNameError(null);
    }
  };

  const colors = {
    bg: isDark ? "#0B0F19" : "#F8FAFC",
    surface: isDark ? "#131A2A" : "#FFFFFF",
    surfaceElevated: isDark ? "#1C253B" : "#F1F5F9",
    border: isDark ? "#263147" : "#E2E8F0",
    textPrimary: isDark ? "#F8FAFC" : "#0F172A",
    textSecondary: isDark ? "#94A3B8" : "#475569",
    textMuted: isDark ? "#64748B" : "#94A3B8",
    primary: isDark ? "#818CF8" : "#4F46E5",
    primaryBg: isDark ? "rgba(129, 140, 248, 0.14)" : "rgba(79, 70, 229, 0.08)",
    primaryFg: isDark ? "#0B0F19" : "#FFFFFF",
  };

  const progressStyle = useAnimatedStyle(() => ({
    width: withSpring(`${(step / TOTAL_STEPS) * 100}%`, {
      damping: 18,
      stiffness: 160,
    }),
  }));

  const currentExam = EXAMS.find((e) => e.id === selectedExamId) ?? EXAMS[0];

  const handleSelectExam = (examId: string) => {
    setSelectedExamId(examId);
    const exam = EXAMS.find((e) => e.id === examId);
    if (exam) {
      setSelectedSubjects([...exam.subjects.slice(0, 2)]);
    }
  };

  const toggleSubject = (subject: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject)
        ? prev.filter((s) => s !== subject)
        : [...prev, subject]
    );
  };

  const handleComplete = async () => {
    setIsCompleting(true);
    try {
      // TODO: Send profile + exam + subjects + dailyGoal to Spring Boot /api/onboarding
      await SecureStore.setItemAsync("revise_helper_onboarded", "true");
      await SecureStore.setItemAsync(
        "revise_helper_user_profile",
        JSON.stringify({
          fullName: fullName.trim() || "Learner",
          examId: selectedExamId,
          subjects: selectedSubjects,
          dailyGoal,
        })
      );
      router.replace("/(tabs)" as never);
    } finally {
      setIsCompleting(false);
    }
  };

  const canContinue = () => {
    if (step === 2) return fullName.trim().length >= 2 && !nameError;
    if (step === 4) return selectedSubjects.length > 0;
    return true;
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Top Progress Bar */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            {step > 1 ? (
              <Pressable onPress={() => setStep((s) => s - 1)} hitSlop={12}>
                <Text style={[styles.backText, { color: colors.textSecondary }]}>
                  Back
                </Text>
              </Pressable>
            ) : (
              <View style={styles.spacer} />
            )}
            <Text style={[styles.stepLabel, { color: colors.textMuted }]}>
              Step {step} of {TOTAL_STEPS}
            </Text>
          </View>
          <View
            style={[styles.progressTrack, { backgroundColor: colors.border }]}
          >
            <Animated.View
              style={[
                styles.progressFill,
                { backgroundColor: colors.primary },
                progressStyle,
              ]}
            />
          </View>
        </View>

        {/* Step Content */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 1 && (
            <Animated.View
              key="step-1"
              entering={FadeInRight.duration(320)}
              exiting={FadeOutLeft.duration(220)}
              style={styles.stepContainer}
            >
              <Text style={[styles.eyebrow, { color: colors.primary }]}>
                WELCOME TO REVIO
              </Text>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Revise smarter,{"\n"}remember longer.
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Turn lengthy notes and exam topics into concise flashcards
                powered by active recall and spaced repetition.
              </Text>

              <View style={styles.authButtons}>
                <Pressable
                  onPress={() => {
                    setAuthMethod("google");
                    setStep(2);
                  }}
                  style={[
                    styles.googleButton,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.googleG, { color: colors.primary }]}>
                    G
                  </Text>
                  <Text
                    style={[
                      styles.googleButtonText,
                      { color: colors.textPrimary },
                    ]}
                  >
                    Continue with Google
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setAuthMethod("guest");
                    setStep(2);
                  }}
                  style={styles.ghostButton}
                >
                  <Text
                    style={[
                      styles.ghostButtonText,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Preview without signing in
                  </Text>
                </Pressable>
              </View>
            </Animated.View>
          )}

          {step === 2 && (
            <Animated.View
              key="step-2"
              entering={FadeInRight.duration(320)}
              exiting={FadeOutLeft.duration(220)}
              style={styles.stepContainer}
            >
              <Text style={[styles.eyebrow, { color: colors.primary }]}>
                PERSONALIZE
              </Text>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                What should we{"\n"}call you?
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                {authMethod === "google"
                  ? "Confirm your display name for your study profile."
                  : "We'll use this to personalize your revision dashboard."}
              </Text>

              <Animated.View style={shakeStyle}>
                <TextInput
                  value={fullName}
                  onChangeText={handleNameChange}
                  placeholder="e.g. Aarav Sharma"
                  placeholderTextColor={colors.textMuted}
                  autoFocus
                  autoCapitalize="words"
                  returnKeyType="next"
                  onSubmitEditing={() => {
                    if (canContinue()) setStep(3);
                  }}
                  style={[
                    styles.nameInput,
                    {
                      backgroundColor: colors.surface,
                      borderColor: nameError
                        ? isDark
                          ? "#F87171"
                          : "#EF4444"
                        : colors.border,
                      color: colors.textPrimary,
                    },
                  ]}
                />
              </Animated.View>
              {nameError ? (
                <Text
                  style={{
                    color: isDark ? "#F87171" : "#EF4444",
                    fontSize: 13,
                    fontWeight: "500",
                    marginTop: 8,
                  }}
                >
                  {nameError}
                </Text>
              ) : null}
            </Animated.View>
          )}

          {step === 3 && (
            <Animated.View
              key="step-3"
              entering={FadeInRight.duration(320)}
              exiting={FadeOutLeft.duration(220)}
              style={styles.stepContainer}
            >
              <Text style={[styles.eyebrow, { color: colors.primary }]}>
                TARGET EXAM
              </Text>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                What are you{"\n"}preparing for?
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                You can change this anytime from your dashboard.
              </Text>

              <View style={styles.cardList}>
                {EXAMS.map((exam) => {
                  const active = selectedExamId === exam.id;
                  return (
                    <Pressable
                      key={exam.id}
                      onPress={() => handleSelectExam(exam.id)}
                      style={[
                        styles.examCard,
                        {
                          backgroundColor: active
                            ? colors.primaryBg
                            : colors.surface,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.examTitle,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {exam.title}
                      </Text>
                      <Text
                        style={[
                          styles.examSubtitle,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {exam.subtitle}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </Animated.View>
          )}

          {step === 4 && (
            <Animated.View
              key="step-4"
              entering={FadeInRight.duration(320)}
              exiting={FadeOutLeft.duration(220)}
              style={styles.stepContainer}
            >
              <Text style={[styles.eyebrow, { color: colors.primary }]}>
                STUDY PREFERENCES
              </Text>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Pick your subjects{"\n"}& daily pace.
              </Text>

              <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
                Focus Subjects ({currentExam.title})
              </Text>
              <View style={styles.chipWrap}>
                {currentExam.subjects.map((subject) => {
                  const active = selectedSubjects.includes(subject);
                  return (
                    <Pressable
                      key={subject}
                      onPress={() => toggleSubject(subject)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active
                            ? colors.primaryBg
                            : colors.surface,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          {
                            color: active
                              ? colors.primary
                              : colors.textPrimary,
                          },
                        ]}
                      >
                        {subject}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text
                style={[
                  styles.sectionLabel,
                  { color: colors.textSecondary, marginTop: 24 },
                ]}
              >
                Daily Revision Goal
              </Text>
              <View style={styles.goalRow}>
                {DAILY_GOALS.map((goal) => {
                  const active = dailyGoal === goal;
                  return (
                    <Pressable
                      key={goal}
                      onPress={() => setDailyGoal(goal)}
                      style={[
                        styles.goalPill,
                        {
                          backgroundColor: active
                            ? colors.primary
                            : colors.surface,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.goalText,
                          {
                            color: active
                              ? colors.primaryFg
                              : colors.textPrimary,
                          },
                        ]}
                      >
                        {goal} cards
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </Animated.View>
          )}

          {step === 5 && (
            <Animated.View
              key="step-5"
              entering={FadeInRight.duration(320)}
              exiting={FadeOutLeft.duration(220)}
              style={styles.stepContainer}
            >
              <Text style={[styles.eyebrow, { color: colors.primary }]}>
                ALL SET
              </Text>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Ready to revise,{"\n"}
                {fullName.trim() || "Learner"}.
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Your personalized workspace is configured.
              </Text>

              <View
                style={[
                  styles.summaryCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryKey, { color: colors.textMuted }]}>
                    Exam
                  </Text>
                  <Text
                    style={[styles.summaryVal, { color: colors.textPrimary }]}
                  >
                    {currentExam.title}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryKey, { color: colors.textMuted }]}>
                    Subjects
                  </Text>
                  <Text
                    style={[styles.summaryVal, { color: colors.textPrimary }]}
                  >
                    {selectedSubjects.join(", ")}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryKey, { color: colors.textMuted }]}>
                    Daily Goal
                  </Text>
                  <Text
                    style={[styles.summaryVal, { color: colors.textPrimary }]}
                  >
                    {dailyGoal} cards / day
                  </Text>
                </View>
              </View>
            </Animated.View>
          )}
        </ScrollView>

        {/* Bottom CTA */}
        {step > 1 && (
          <View style={styles.footer}>
            <Pressable
              disabled={!canContinue() || isCompleting}
              onPress={() => {
                if (step < TOTAL_STEPS) {
                  setStep((s) => s + 1);
                } else {
                  handleComplete();
                }
              }}
              style={[
                styles.primaryButton,
                {
                  backgroundColor: colors.primary,
                  opacity: !canContinue() || isCompleting ? 0.5 : 1,
                },
              ]}
            >
              <Text
                style={[styles.primaryButtonText, { color: colors.primaryFg }]}
              >
                {step === TOTAL_STEPS ? "Go to Dashboard" : "Continue"}
              </Text>
            </Pressable>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingTop: 12,
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backText: { fontSize: 15, fontWeight: "600" },
  spacer: { width: 40 },
  stepLabel: { fontSize: 13, fontWeight: "500" },
  progressTrack: {
    height: 4,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
  },
  stepContainer: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    lineHeight: 38,
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 28,
  },
  authButtons: {
    marginTop: 16,
    gap: 14,
  },
  googleButton: {
    height: 54,
    borderRadius: 14,
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  googleG: {
    fontSize: 20,
    fontWeight: "800",
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  ghostButton: {
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  ghostButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  nameInput: {
    height: 56,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 18,
    fontSize: 18,
    fontWeight: "500",
  },
  cardList: {
    gap: 12,
  },
  examCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 18,
    gap: 4,
  },
  examTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  examSubtitle: {
    fontSize: 14,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  chipText: {
    fontSize: 14,
    fontWeight: "600",
  },
  goalRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  goalPill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  goalText: {
    fontSize: 14,
    fontWeight: "600",
  },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 18,
    gap: 14,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  summaryKey: {
    fontSize: 14,
    fontWeight: "500",
  },
  summaryVal: {
    fontSize: 14,
    fontWeight: "600",
    flexShrink: 1,
    textAlign: "right",
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    paddingTop: 8,
  },
  primaryButton: {
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
});
