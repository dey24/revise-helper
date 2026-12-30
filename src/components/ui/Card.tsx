import React from "react";
import { View, type ViewProps } from "react-native";

interface CardProps extends ViewProps {
  elevated?: boolean;
}

/**
 * Themed surface container with subtle border and rounded corners.
 */
export function Card({
  children,
  elevated = false,
  className = "",
  ...props
}: CardProps) {
  const surfaceClass = elevated ? "bg-surface-elevated" : "bg-surface";
  return (
    <View
      className={`${surfaceClass} rounded-2xl border border-border p-4 ${className}`}
      {...props}
    >
      {children}
    </View>
  );
}
