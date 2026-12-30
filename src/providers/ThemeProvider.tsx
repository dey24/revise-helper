import React, { createContext, useContext, useEffect, useState } from "react";
import { useColorScheme as useRNColorScheme } from "react-native";
import * as SecureStore from "expo-secure-store";
import { useColorScheme as useNWColorScheme } from "nativewind";

export type ThemeMode = "light" | "dark" | "system";

interface ThemeContextValue {
  themeMode: ThemeMode;
  resolvedScheme: "light" | "dark";
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const THEME_STORAGE_KEY = "revise_helper_theme_mode";

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Manages Light/Dark/System theme state and persists user preference.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useRNColorScheme();
  const { setColorScheme: setNWColorScheme } = useNWColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>("system");

  const applyNWScheme = (mode: ThemeMode) => {
    try {
      setNWColorScheme(mode);
    } catch {
      // Safe fallback when Metro hasn't reloaded NativeWind darkMode: "class"
    }
  };

  useEffect(() => {
    SecureStore.getItemAsync(THEME_STORAGE_KEY)
      .then((saved) => {
        if (saved === "light" || saved === "dark" || saved === "system") {
          setThemeModeState(saved);
          applyNWScheme(saved);
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    applyNWScheme(mode);
    SecureStore.setItemAsync(THEME_STORAGE_KEY, mode).catch(() => {});
  };

  const resolvedScheme: "light" | "dark" =
    themeMode === "system"
      ? systemScheme === "dark"
        ? "dark"
        : "light"
      : themeMode;

  const toggleTheme = () => {
    setThemeMode(resolvedScheme === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider
      value={{ themeMode, resolvedScheme, setThemeMode, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Returns the current theme mode, resolved color scheme, and theme mutators.
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
