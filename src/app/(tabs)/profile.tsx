import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useTheme } from "@/providers/ThemeProvider";

export default function ProfileScreen() {
  const { resolvedScheme, toggleTheme } = useTheme();
  const isDark = resolvedScheme === "dark";

  const [fullName, setFullName] = useState("Aarav Sharma");
  const [email] = useState("aarav.sharma@example.com");
  const [examId, setExamId] = useState("NEET");

  useEffect(() => {
    SecureStore.getItemAsync("revise_helper_user_profile")
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed.fullName) setFullName(parsed.fullName);
        if (parsed.examId) setExamId(parsed.examId);
      })
      .catch(() => {});
  }, []);

  const colors = {
    bg: isDark ? "#0B0F19" : "#F8FAFC",
    surface: isDark ? "#131A2A" : "#FFFFFF",
    border: isDark ? "#263147" : "#E2E8F0",
    textPrimary: isDark ? "#F8FAFC" : "#0F172A",
    textSecondary: isDark ? "#94A3B8" : "#475569",
    primary: isDark ? "#818CF8" : "#4F46E5",
    primaryBg: isDark ? "rgba(129, 140, 248, 0.14)" : "rgba(79, 70, 229, 0.08)",
    danger: isDark ? "#F87171" : "#EF4444",
    dangerBg: isDark ? "rgba(248, 113, 113, 0.14)" : "rgba(239, 68, 68, 0.08)",
  };

  const initials = fullName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("revise_helper_onboarded");
    await SecureStore.deleteItemAsync("revise_helper_user_profile");
    router.replace("/onboarding");
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <View style={styles.container}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            Profile
          </Text>

          {/* User Avatar & Info */}
          <View
            style={[
              styles.profileCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[styles.avatar, { backgroundColor: colors.primaryBg }]}
            >
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {initials || "RV"}
              </Text>
            </View>
            <Text style={[styles.name, { color: colors.textPrimary }]}>
              {fullName}
            </Text>
            <Text style={[styles.email, { color: colors.textSecondary }]}>
              {email}
            </Text>
            <View
              style={[styles.examBadge, { backgroundColor: colors.primaryBg }]}
            >
              <Text style={[styles.examBadgeText, { color: colors.primary }]}>
                {examId === "GENERAL" ? "General Study" : examId}
              </Text>
            </View>
          </View>

          {/* Appearance Toggle */}
          <Pressable
            onPress={toggleTheme}
            style={[
              styles.settingRow,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.settingLeft}>
              <Text style={{ fontSize: 18, color: colors.textPrimary }}>
                {isDark ? "☾" : "☀"}
              </Text>
              <Text style={[styles.settingText, { color: colors.textPrimary }]}>
                Appearance
              </Text>
            </View>
            <Text style={[styles.settingVal, { color: colors.textSecondary }]}>
              {isDark ? "Dark" : "Light"}
            </Text>
          </Pressable>
        </View>

        {/* Logout Button at Bottom */}
        <Pressable
          onPress={handleLogout}
          style={[
            styles.logoutBtn,
            { backgroundColor: colors.dangerBg, borderColor: colors.danger },
          ]}
        >
          <Text style={[styles.logoutText, { color: colors.danger }]}>
            Log Out
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 20,
  },
  profileCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 6,
    marginBottom: 16,
  },
  avatar: {
    height: 76,
    width: 76,
    borderRadius: 38,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: "700",
  },
  name: {
    fontSize: 20,
    fontWeight: "700",
  },
  email: {
    fontSize: 14,
  },
  examBadge: {
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  examBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  settingRow: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  settingText: {
    fontSize: 15,
    fontWeight: "600",
  },
  settingVal: {
    fontSize: 14,
    fontWeight: "500",
  },
  logoutBtn: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: "700",
  },
});
