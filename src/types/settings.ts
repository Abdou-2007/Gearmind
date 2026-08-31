export type UnitSystem = "metric" | "imperial";
export type ThemeMode = "dark" | "light" | "system";
export type AIProviderId = "openai" | "gemini";
export type AppLanguage = "en" | "fr" | "ar";

export interface BluetoothPrefs {
  autoConnect: boolean;
  /** Adapter the user connected to last time, e.g. "Vgate iCar Pro". Null until a real connection happens. */
  lastAdapterName: string | null;
}

export interface SettingsState {
  units: UnitSystem;
  theme: ThemeMode;
  aiProvider: AIProviderId;
  language: AppLanguage;
  bluetooth: BluetoothPrefs;
}

export const DEFAULT_SETTINGS: SettingsState = {
  units: "metric",
  theme: "dark", // ARCHITECTURE.md §12: dark mode first
  aiProvider:
    (import.meta.env.VITE_AI_PROVIDER as AIProviderId | undefined) ?? "openai",
  language: "en",
  bluetooth: {
    autoConnect: true,
    lastAdapterName: null,
  },
};
