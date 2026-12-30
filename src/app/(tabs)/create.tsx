import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/providers/ThemeProvider";

export default function CreateDeckScreen() {
  const { resolvedScheme } = useTheme();
  const isDark = resolvedScheme === "dark";

  return (
    <SafeAreaView
      style={[
        styles.safe,
        { backgroundColor: isDark ? "#0B0F19" : "#F8FAFC" },
      ]}
    >
      <View style={styles.container}>
        <Text
          style={[
            styles.title,
            { color: isDark ? "#F8FAFC" : "#0F172A" },
          ]}
        >
          Create New Deck
        </Text>
        <Text
          style={[
            styles.sub,
            { color: isDark ? "#94A3B8" : "#475569" },
          ]}
        >
          Upload study material or generate from an exam topic.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  sub: {
    fontSize: 15,
  },
});
