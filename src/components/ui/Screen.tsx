import React from "react";
import { View, type ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ScreenProps extends ViewProps {
  padded?: boolean;
}

/**
 * Base screen wrapper with safe-area insets and themed background.
 */
export function Screen({
  children,
  padded = true,
  className = "",
  ...props
}: ScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View
        className={`flex-1 ${padded ? "px-5 pt-3" : ""} ${className}`}
        {...props}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}
