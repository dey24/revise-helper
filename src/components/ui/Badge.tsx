import React from "react";
import { Text, View } from "react-native";

type BadgeVariant = "default" | "primary" | "success" | "warning" | "danger";

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  className?: string;
}

const BADGE_BG: Record<BadgeVariant, string> = {
  default: "bg-surface-elevated border border-border",
  primary: "bg-primary/15",
  success: "bg-success/15",
  warning: "bg-warning/15",
  danger: "bg-danger/15",
};

const BADGE_TEXT: Record<BadgeVariant, string> = {
  default: "text-text-secondary",
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

/**
 * Compact status or category pill badge.
 */
export function Badge({
  label,
  variant = "default",
  className = "",
}: BadgeProps) {
  return (
    <View
      className={`self-start rounded-full px-3 py-1 ${BADGE_BG[variant]} ${className}`}
    >
      <Text className={`text-xs font-semibold ${BADGE_TEXT[variant]}`}>
        {label}
      </Text>
    </View>
  );
}
