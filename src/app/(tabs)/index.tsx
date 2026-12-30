import { useTheme } from "@/providers/ThemeProvider";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const EXAMS = ["NEET", "JEE", "CAT", "GENERAL"] as const;

interface DeckItem {
  id: string;
  examId: string;
  title: string;
  subject: string;
  dueCount: number;
  masteredCount: number;
  coveragePercent: number;
}

const SAMPLE_DECKS: DeckItem[] = [
  {
    id: "1",
    examId: "NEET",
    title: "Human Physiology — Respiration",
    subject: "Biology",
    dueCount: 8,
    masteredCount: 16,
    coveragePercent: 84,
  },
  {
    id: "2",
    examId: "NEET",
    title: "Electrostatics & Gauss Law",
    subject: "Physics",
    dueCount: 6,
    masteredCount: 12,
    coveragePercent: 72,
  },
  {
    id: "3",
    examId: "NEET",
    title: "Chemical Bonding & VSEPR",
    subject: "Chemistry",
    dueCount: 4,
    masteredCount: 14,
    coveragePercent: 91,
  },
  {
    id: "4",
    examId: "JEE",
    title: "Integration & Definite Integrals",
    subject: "Mathematics",
    dueCount: 5,
    masteredCount: 9,
    coveragePercent: 68,
  },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardScreen() {
  const { resolvedScheme, toggleTheme } = useTheme();
  const isDark = resolvedScheme === "dark";

  const [userName, setUserName] = useState("Learner");
  const [activeExam, setActiveExam] = useState<string>("NEET");
  const [examModalOpen, setExamModalOpen] = useState(false);

  // Filter decks by active exam; will be replaced by Spring Boot API + SQLite cache
  const decks = SAMPLE_DECKS.filter((d) => d.examId === activeExam);
  const totalDue = decks.reduce((sum, d) => sum + d.dueCount, 0);
  const totalMastered = decks.reduce((sum, d) => sum + d.masteredCount, 0);
  const activeExamLabel =
    activeExam === "GENERAL" ? "General Study" : activeExam;

  useEffect(() => {
    SecureStore.getItemAsync("revise_helper_user_profile")
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed.fullName) setUserName(parsed.fullName.split(" ")[0]);
        if (parsed.examId) setActiveExam(parsed.examId);
      })
      .catch(() => { });
  }, []);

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
    success: isDark ? "#34D399" : "#10B981",
    warning: isDark ? "#FBBF24" : "#F59E0B",
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Top Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>
              {getGreeting()},
            </Text>
            <View style={styles.nameRow}>
              <Text style={[styles.userName, { color: colors.textPrimary }]}>
                {userName}
              </Text>
              <Pressable
                onPress={() => setExamModalOpen(true)}
                style={[
                  styles.examPill,
                  {
                    backgroundColor: colors.primaryBg,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <Text style={[styles.examPillText, { color: colors.primary }]}>
                  {activeExam === "GENERAL" ? "General Study" : activeExam} ▾
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.headerActions}>
            <View
              style={[
                styles.streakPill,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.streakText, { color: colors.warning }]}>
                🔥 5d
              </Text>
            </View>
            <Pressable
              onPress={toggleTheme}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={{ fontSize: 18, color: colors.textPrimary }}>
                {isDark ? "☀" : "☾"}
              </Text>
            </Pressable>
            {/* <Pressable
              onPress={() => router.push("/(tabs)/profile" as never)}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={{ fontSize: 18, color: colors.textPrimary }}>⚙</Text>
            </Pressable> */}
          </View>
        </View>

        {/* 2. Hero Card: Due Today */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          {decks.length > 0 ? (
            <>
              <View style={styles.heroTop}>
                <View>
                  <Text style={[styles.heroEyebrow, { color: colors.primary }]}>
                    DUE TODAY
                  </Text>
                  <Text style={[styles.heroCount, { color: colors.textPrimary }]}>
                    {totalDue} cards ready
                  </Text>
                  <Text
                    style={[styles.heroSub, { color: colors.textSecondary }]}
                  >
                    Active recall keeps your memory sharp.
                  </Text>
                </View>
                <View
                  style={[
                    styles.heroBadge,
                    { backgroundColor: colors.primaryBg },
                  ]}
                >
                  <Text style={{ fontSize: 22, color: colors.primary }}>⚡</Text>
                </View>
              </View>

              <Pressable
                onPress={() => router.push("/revision" as never)}
                style={[
                  styles.heroCta,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Text
                  style={[styles.heroCtaText, { color: colors.primaryFg }]}
                >
                  Start Revision →
                </Text>
              </Pressable>
            </>
          ) : (
            <View style={styles.emptyHero}>
              <Text style={[styles.heroEyebrow, { color: colors.primary }]}>
                {activeExamLabel.toUpperCase()}
              </Text>
              <Text style={[styles.heroCount, { color: colors.textPrimary }]}>
                No {activeExamLabel} decks yet
              </Text>
              <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
                Upload notes or pick a {activeExamLabel} topic to create your
                first deck.
              </Text>
              <Pressable
                onPress={() => router.push("/(tabs)/create" as never)}
                style={[styles.heroCta, { backgroundColor: colors.primary }]}
              >
                <Text style={[styles.heroCtaText, { color: colors.primaryFg }]}>
                  Create {activeExamLabel} Deck
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* 3. Quick Stats Row (Exam-specific) */}
        <View style={styles.statsRow}>
          <View
            style={[
              styles.statTile,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.statVal, { color: colors.textPrimary }]}>
              {decks.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Total Decks
            </Text>
          </View>
          <View
            style={[
              styles.statTile,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.statVal, { color: colors.success }]}>
              {totalMastered}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Mastered
            </Text>
          </View>
        </View>

        {/* 4. Quick Generate Section */}
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Quick Generate
        </Text>
        <View style={styles.generateRow}>
          <Pressable
            onPress={() => router.push("/(tabs)/create" as never)}
            style={[
              styles.genCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.genIconWrap,
                { backgroundColor: colors.primaryBg },
              ]}
            >
              <Text style={{ fontSize: 18, color: colors.primary }}>📄</Text>
            </View>
            <Text style={[styles.genTitle, { color: colors.textPrimary }]}>
              Upload Material
            </Text>
            <Text style={[styles.genSub, { color: colors.textSecondary }]}>
              PDF, DOCX, images or text
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("/(tabs)/create" as never)}
            style={[
              styles.genCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.genTopRow}>
              <View
                style={[
                  styles.genIconWrap,
                  { backgroundColor: colors.primaryBg },
                ]}
              >
                <Text style={{ fontSize: 18, color: colors.primary }}>🎓</Text>
              </View>
              <View
                style={[
                  styles.quotaBadge,
                  { backgroundColor: colors.surfaceElevated },
                ]}
              >
                <Text style={[styles.quotaText, { color: colors.primary }]}>
                  3 left
                </Text>
              </View>
            </View>
            <Text style={[styles.genTitle, { color: colors.textPrimary }]}>
              Exam Topic
            </Text>
            <Text style={[styles.genSub, { color: colors.textSecondary }]}>
              Subject, topic & difficulty
            </Text>
          </Pressable>
        </View>

        {/* 5. Recent / Active Decks */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Recent Decks
          </Text>
          <Text style={[styles.sectionCount, { color: colors.textMuted }]}>
            {decks.length} active
          </Text>
        </View>

        <View style={styles.deckList}>
          {decks.length === 0 ? (
            <View
              style={[
                styles.emptyDeckCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.emptyDeckTitle, { color: colors.textPrimary }]}>
                No decks for {activeExamLabel}
              </Text>
              <Text style={[styles.emptyDeckSub, { color: colors.textSecondary }]}>
                You haven&apos;t added any {activeExamLabel} decks yet. Use Quick
                Generate above to get started.
              </Text>
            </View>
          ) : (
            decks.map((deck) => (
              <Pressable
                key={deck.id}
                onPress={() =>
                  router.push({
                    pathname: "/revision",
                    params: { deckId: deck.id },
                  } as never)
                }
                style={[
                  styles.deckCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.deckTop}>
                  <View
                    style={[
                      styles.subjectBadge,
                      { backgroundColor: colors.primaryBg },
                    ]}
                  >
                    <Text style={[styles.subjectText, { color: colors.primary }]}>
                      {deck.subject}
                    </Text>
                  </View>
                  <Text style={[styles.dueText, { color: colors.warning }]}>
                    {deck.dueCount} due
                  </Text>
                </View>

                <Text style={[styles.deckTitle, { color: colors.textPrimary }]}>
                  {deck.title}
                </Text>

                <View style={styles.coverageRow}>
                  <View
                    style={[
                      styles.coverageTrack,
                      { backgroundColor: colors.surfaceElevated },
                    ]}
                  >
                    <View
                      style={[
                        styles.coverageFill,
                        {
                          width: `${deck.coveragePercent}%`,
                          backgroundColor: colors.primary,
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={[styles.coveragePct, { color: colors.textSecondary }]}
                  >
                    {deck.coveragePercent}% covered
                  </Text>
                </View>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>

      {/* Exam Switcher Modal */}
      <Modal
        visible={examModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setExamModalOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setExamModalOpen(false)}
        >
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Switch Active Exam
            </Text>
            {EXAMS.map((exam) => {
              const selected = activeExam === exam;
              return (
                <Pressable
                  key={exam}
                  onPress={() => {
                    setActiveExam(exam);
                    setExamModalOpen(false);
                  }}
                  style={[
                    styles.modalOption,
                    {
                      backgroundColor: selected
                        ? colors.primaryBg
                        : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.modalOptionText,
                      {
                        color: selected ? colors.primary : colors.textPrimary,
                      },
                    ]}
                  >
                    {exam === "GENERAL" ? "General Study" : exam}
                  </Text>
                  {selected ? (
                    <Text style={{ fontSize: 16, fontWeight: "700", color: colors.primary }}>
                      ✓
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerLeft: { gap: 2 },
  greeting: { fontSize: 13, fontWeight: "500" },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  userName: {
    fontSize: 24,
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  examPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  examPillText: {
    fontSize: 12,
    fontWeight: "700",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  streakPill: {
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  streakText: {
    fontSize: 13,
    fontWeight: "700",
  },
  iconBtn: {
    height: 40,
    width: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  heroCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginBottom: 16,
    gap: 18,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 4,
  },
  heroCount: {
    fontSize: 26,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  heroSub: {
    fontSize: 14,
    marginTop: 4,
  },
  heroBadge: {
    height: 48,
    width: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  heroCta: {
    height: 48,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  heroCtaText: {
    fontSize: 15,
    fontWeight: "700",
  },
  emptyHero: { gap: 10 },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  statTile: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: "center",
    gap: 2,
  },
  statVal: {
    fontSize: 20,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 12,
  },
  sectionCount: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 12,
  },
  generateRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  genCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  genTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  genIconWrap: {
    height: 40,
    width: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  quotaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  quotaText: {
    fontSize: 11,
    fontWeight: "700",
  },
  genTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  genSub: {
    fontSize: 12,
    lineHeight: 17,
  },
  deckList: {
    gap: 12,
  },
  deckCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  deckTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  subjectBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  subjectText: {
    fontSize: 12,
    fontWeight: "600",
  },
  dueText: {
    fontSize: 12,
    fontWeight: "700",
  },
  deckTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  coverageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  coverageTrack: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    overflow: "hidden",
  },
  coverageFill: {
    height: "100%",
    borderRadius: 999,
  },
  coveragePct: {
    fontSize: 12,
    fontWeight: "500",
  },
  emptyDeckCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    gap: 6,
  },
  emptyDeckTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  emptyDeckSub: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    gap: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },
  modalOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  modalOptionText: {
    fontSize: 15,
    fontWeight: "600",
  },
});
