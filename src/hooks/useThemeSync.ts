import { useEffect } from "react";
import { useSettingsStore } from "@/store/useSettingsStore";

/**
 * Call once near the app root (e.g. in App.tsx). Applies the current
 * `theme` setting to <html> as a "dark" class, following Tailwind's
 * class-based dark mode strategy. "system" tracks the OS preference live.
 */
export function useThemeSync() {
  const theme = useSettingsStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;

    function applyIsDark(isDark: boolean) {
      root.classList.toggle("dark", isDark);
    }

    if (theme === "dark") {
      applyIsDark(true);
      return;
    }
    if (theme === "light") {
      applyIsDark(false);
      return;
    }

    // theme === "system": follow the OS preference and keep listening for changes.
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    applyIsDark(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => applyIsDark(e.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme]);
}
