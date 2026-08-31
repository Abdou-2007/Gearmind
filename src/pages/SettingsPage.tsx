import { Ruler, Moon, Bot, Bluetooth, RotateCcw, Languages } from "lucide-react";
import { useSettingsStore } from "@/store/useSettingsStore";
import { SettingsRow } from "@/components/SettingsRow";
import { SegmentedToggle } from "@/components/SegmentedToggle";
import { Switch } from "@/components/Switch";

export default function SettingsPage() {
  const {
    units,
    theme,
    aiProvider,
    language,
    bluetooth,
    setUnits,
    setTheme,
    setAIProvider,
    setLanguage,
    setBluetoothPrefs,
    resetToDefaults,
  } = useSettingsStore();

  return (
    <div className="mx-auto max-w-lg space-y-8 p-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Language
        </h2>
        <SettingsRow icon={Languages} label="App language" description="Interface direction and new content">
          <SegmentedToggle
            value={language}
            onChange={setLanguage}
            options={[
              { value: "en", label: "English" },
              { value: "fr", label: "Français" },
              { value: "ar", label: "العربية" },
            ]}
          />
        </SettingsRow>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Appearance
        </h2>
        <SettingsRow icon={Moon} label="Theme" description="Choose how GearMind looks">
          <SegmentedToggle
            value={theme}
            onChange={setTheme}
            options={[
              { value: "dark", label: "Dark" },
              { value: "light", label: "Light" },
              { value: "system", label: "System" },
            ]}
          />
        </SettingsRow>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Units
        </h2>
        <SettingsRow icon={Ruler} label="Measurement units" description="Mileage, temperature, pressure">
          <SegmentedToggle
            value={units}
            onChange={setUnits}
            options={[
              { value: "metric", label: "Metric" },
              { value: "imperial", label: "Imperial" },
            ]}
          />
        </SettingsRow>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          AI Diagnosis
        </h2>
        <SettingsRow
          icon={Bot}
          label="AI provider"
          description="Used for AI Diagnosis and the Assistant"
        >
          <SegmentedToggle
            value={aiProvider}
            onChange={setAIProvider}
            options={[
              { value: "openai", label: "OpenAI" },
              { value: "gemini", label: "Gemini" },
            ]}
          />
        </SettingsRow>
        <p className="px-1 text-xs text-muted-foreground">
          Requires the matching API key in your environment. Without one, AI Diagnosis
          automatically falls back to the offline lookup.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Bluetooth
        </h2>
        <SettingsRow
          icon={Bluetooth}
          label="Auto-connect"
          description="Connect to your last adapter automatically when scanning"
        >
          <Switch
            checked={bluetooth.autoConnect}
            onChange={(autoConnect) => setBluetoothPrefs({ autoConnect })}
            label="Auto-connect to last Bluetooth adapter"
          />
        </SettingsRow>
        <p className="px-1 text-xs text-muted-foreground">
          {bluetooth.lastAdapterName
            ? `Last connected: ${bluetooth.lastAdapterName}`
            : "No adapter connected yet — scans currently use simulated data."}
        </p>
      </section>

      <button
        onClick={resetToDefaults}
        className="flex w-full items-center justify-center gap-2 rounded-md border py-3 font-semibold text-muted-foreground hover:text-foreground"
      >
        <RotateCcw className="h-4 w-4" />
        Reset to Defaults
      </button>
    </div>
  );
}
