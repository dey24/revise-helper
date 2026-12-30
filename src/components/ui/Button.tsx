import React from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  type PressableProps,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends Omit<PressableProps, "children"> {
  label: string;
  variant?: ButtonVariant;
  loading?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-primary",
  secondary: "bg-surface-elevated border border-border",
  ghost: "bg-transparent",
  danger: "bg-danger",
};

const TEXT_CLASSES: Record<ButtonVariant, string> = {
  primary: "text-primary-foreground",
  secondary: "text-text-primary",
  ghost: "text-primary",
  danger: "text-white",
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Animated button with spring press feedback and theme-aware variants.
 */
export function Button({
  label,
  variant = "primary",
  loading = false,
  disabled,
  className = "",
  onPressIn,
  onPressOut,
  ...props
}: ButtonProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isDisabled = disabled || loading;

  return (
    <AnimatedPressable
      style={animatedStyle}
      disabled={isDisabled}
      onPressIn={(e) => {
        scale.value = withSpring(0.97, { damping: 15, stiffness: 300 });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, { damping: 15, stiffness: 300 });
        onPressOut?.(e);
      }}
      className={`h-12 flex-row items-center justify-center rounded-xl px-5 ${VARIANT_CLASSES[variant]} ${isDisabled ? "opacity-50" : ""} ${className}`}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === "secondary" || variant === "ghost" ? "#6366f1" : "#ffffff"}
        />
      ) : (
        <Text className={`text-base font-semibold ${TEXT_CLASSES[variant]}`}>
          {label}
        </Text>
      )}
    </AnimatedPressable>
  );
}
