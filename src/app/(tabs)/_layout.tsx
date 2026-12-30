import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/providers/ThemeProvider";
import DashboardScreen from "./index";
import CreateDeckScreen from "./create";
import ProfileScreen from "./profile";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface TabButtonProps {
  label: string;
  symbol: string;
  focused: boolean;
  isCenter?: boolean;
  onPress: () => void;
  colors: {
    primary: string;
    primaryFg: string;
    textMuted: string;
  };
}

function TabButton({
  label,
  symbol,
  focused,
  isCenter,
  onPress,
  colors,
}: TabButtonProps) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.9, { damping: 14, stiffness: 320 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 14, stiffness: 320 });
      }}
      style={[styles.tabBtn, animStyle]}
    >
      {isCenter ? (
        <View style={[styles.centerPill, { backgroundColor: colors.primary }]}>
          <Text
            style={{ fontSize: 24, fontWeight: "600", color: colors.primaryFg }}
          >
            {symbol}
          </Text>
        </View>
      ) : (
        <>
          <Text
            style={{
              fontSize: 18,
              color: focused ? colors.primary : colors.textMuted,
            }}
          >
            {symbol}
          </Text>
          <Text
            style={[
              styles.tabLabel,
              { color: focused ? colors.primary : colors.textMuted },
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </AnimatedPressable>
  );
}

export default function TabsLayout() {
  const { resolvedScheme } = useTheme();
  const isDark = resolvedScheme === "dark";
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [activeIndex, setActiveIndex] = useState(0);
  const translateX = useSharedValue(0);

  const colors = {
    bg: isDark ? "#0B0F19" : "#F8FAFC",
    surface: isDark ? "#131A2A" : "#FFFFFF",
    border: isDark ? "#263147" : "#E2E8F0",
    primary: isDark ? "#818CF8" : "#4F46E5",
    primaryFg: isDark ? "#0B0F19" : "#FFFFFF",
    textMuted: isDark ? "#64748B" : "#94A3B8",
  };

  const switchTab = (nextIndex: number) => {
    if (nextIndex === activeIndex) return;
    setActiveIndex(nextIndex);
    translateX.value = withTiming(-nextIndex * width, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
  };

  const pagerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <View style={styles.viewport}>
        <Animated.View
          style={[
            styles.pager,
            { width: width * 3 },
            pagerStyle,
          ]}
        >
          <View style={[styles.page, { width }]}>
            <DashboardScreen />
          </View>
          <View style={[styles.page, { width }]}>
            <CreateDeckScreen />
          </View>
          <View style={[styles.page, { width }]}>
            <ProfileScreen />
          </View>
        </Animated.View>
      </View>

      <View
        style={[
          styles.tabBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 10),
          },
        ]}
      >
        <TabButton
          label="Home"
          symbol="⌂"
          focused={activeIndex === 0}
          onPress={() => switchTab(0)}
          colors={colors}
        />
        <TabButton
          label="New"
          symbol="+"
          focused={activeIndex === 1}
          isCenter
          onPress={() => switchTab(1)}
          colors={colors}
        />
        <TabButton
          label="Profile"
          symbol="◉"
          focused={activeIndex === 2}
          onPress={() => switchTab(2)}
          colors={colors}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  viewport: {
    flex: 1,
    overflow: "hidden",
  },
  pager: {
    flex: 1,
    flexDirection: "row",
  },
  page: {
    flex: 1,
  },
  tabBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderTopWidth: 1,
    paddingTop: 10,
  },
  tabBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
  },
  centerPill: {
    height: 46,
    width: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
});
