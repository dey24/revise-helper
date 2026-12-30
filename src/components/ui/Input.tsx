import React from "react";
import { Text, TextInput, View, type TextInputProps } from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerClassName?: string;
}

/**
 * Themed text input with optional label and validation error message.
 */
export function Input({
  label,
  error,
  containerClassName = "",
  className = "",
  ...props
}: InputProps) {
  return (
    <View className={`gap-1.5 ${containerClassName}`}>
      {label ? (
        <Text className="text-sm font-medium text-text-secondary">{label}</Text>
      ) : null}
      <TextInput
        placeholderTextColor="#94a3b8"
        className={`h-12 rounded-xl border bg-surface px-4 text-base text-text-primary ${
          error ? "border-danger" : "border-border"
        } ${className}`}
        {...props}
      />
      {error ? <Text className="text-xs text-danger">{error}</Text> : null}
    </View>
  );
}
