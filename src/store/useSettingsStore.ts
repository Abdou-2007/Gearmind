import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_SETTINGS,
  type AIProviderId,
  type AppLanguage,
  type BluetoothPrefs,
  type SettingsState,
  type ThemeMode,
  type UnitSystem,
} from "@/types/settings";

interface SettingsStore extends SettingsState {
  setUnits: (units: UnitSystem) => void;
  setTheme: (theme: ThemeMode) => void;
  setAIProvider: (provider: AIProviderId) => void;
  setLanguage: (language: AppLanguage) => void;
  setBluetoothPrefs: (prefs: Partial<BluetoothPrefs>) => void;
  resetToDefaults: () => void;
}

/**
 * TODO(db): once `lib/db` has a `settings` table (ARCHITECTURE.md §10),
 * replace the `persist` localStorage adapter below with a custom storage
 * adapter backed by `lib/db`. Every action/selector here stays the same —
 * only the persistence layer changes, so no callers need to be touched.
 */
export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setUnits: (units) => set({ units }),
      setTheme: (theme) => set({ theme }),
      setAIProvider: (aiProvider) => set({ aiProvider }),
      setLanguage: (language) => set({ language }),
      setBluetoothPrefs: (prefs) =>
        set((state) => ({ bluetooth: { ...state.bluetooth, ...prefs } })),
      resetToDefaults: () => set(DEFAULT_SETTINGS),
    }),
    { name: "gearmind-settings" },
  ),
);
