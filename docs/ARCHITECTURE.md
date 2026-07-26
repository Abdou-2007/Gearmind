# Architecture

This document describes how GearMind is structured, how data flows through the app, and the domain models carried over from the original Flutter prototype. It exists so AI tools and future contributors don't have to reverse-engineer intent from code.

---

## 1. Project Philosophy

- Treat this like a commercial application, not a prototype.
- Quality over speed. No giant files, no duplicated logic.
- Architecture must allow future growth (cloud sync, accounts, VIN decoding, real OBD hardware) **without rewrites**.
- Strict separation of concerns: UI, business logic, Bluetooth, AI, and database code never mix in the same file.
- No hardcoded diagnostic values anywhere near the AI Diagnosis feature — it must always be driven by real input (`ScanResult`), never stubbed with fixed text in production code paths.

## 2. Target Platforms

One codebase, nearly identical functionality everywhere:

- Android / iOS — React Native
- Windows / macOS / Linux — Tauri (or Electron)
- Web — React (Vite), with Web Bluetooth where supported

## 3. Folder Structure

```
src/
  components/       # dumb/reusable UI (Button, Card, HealthGauge, FaultCard...)
  features/         # one folder per domain, owns its own components/hooks/logic
    garage/
    scan/
    diagnosis/
    repair-guide/
    history/
    maintenance/
    assistant/
    settings/
  hooks/            # cross-feature hooks (useTheme, useDebounce, etc.)
  lib/
    obd/            # Bluetooth + OBD protocol logic, PID parsing
    ai/             # AI provider clients, prompt builders
    db/             # SQLite access layer, migrations, queries
    utils/          # generic helpers (formatting, validation)
  pages/            # route-level components, compose features together
  store/            # zustand stores (one per domain, not one giant store)
  types/            # shared TypeScript types/interfaces (ScanResult, Vehicle, FaultCode...)
  App.tsx
  main.tsx
```

**Rule of thumb:** if a component only makes sense inside one feature, it lives in `features/<name>/`. If it's generic enough to reuse anywhere (buttons, cards, gauges), it lives in `components/`.

## 4. Data Flow

```
UI (pages/features)
   ↓ calls
store (zustand actions)
   ↓ calls
lib/obd | lib/ai | lib/db
   ↓ returns typed data
store updates state
   ↓
UI re-renders via selectors
```

- Components never talk to `lib/obd`, `lib/ai`, or `lib/db` directly — they go through a store action.
- Stores hold state + orchestration; they don't contain protocol/parsing logic themselves (that lives in `lib/`).
- This keeps Bluetooth/AI/DB code testable and swappable (e.g., replacing simulated scan with real Bluetooth later touches only `lib/obd`, not the UI).

## 5. State Management (Zustand)

One store per domain, not a single global store:

- `useVehicleStore` — garage, vehicle CRUD
- `useScanStore` — current scan progress, latest `ScanResult`
- `useDiagnosisStore` — AI diagnosis output for the active scan
- `useHistoryStore` — past scans
- `useSettingsStore` — units, theme, AI provider, bluetooth prefs

Stores expose actions (`addVehicle`, `startScan`, `runDiagnosis`) rather than letting components mutate state directly.

## 6. Core Domain Models

### Vehicle
```ts
interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  vin: string;
  mileage: number;
  fuelType: string;
  transmission: string;
  engine: string;
  photoUrl?: string;   // future
  ownerId?: string;    // future
}
```

### ScanResult
```ts
interface ScanResult {
  vin: string;
  overallHealthScore: number; // 0-100
  engineHealth: number;
  batteryHealth: number;
  ecuHealth: number;
  fuelSystemHealth: number;
  transmissionHealth: number;
  rpm: number;
  speed: number;
  batteryVoltage: number;
  coolantTemp: number;
  throttlePosition: number;
  engineLoad: number;
  fuelPressure: number;
  intakeAirTemp: number;
  faultCodes: FaultCode[];
  scanDate: string; // ISO date
}
```

### FaultCode
```ts
interface FaultCode {
  code: string;         // e.g. "P0420"
  title: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
}
```

### Health Score Ranges (used for the circular indicator and system cards)
| Range | Label | Color |
|---|---|---|
| 90–100 | Excellent | Green |
| 70–89 | Good | Orange |
| 50–69 | Fair | Yellow |
| <50 | Poor | Red |

## 7. Scan Engine

`lib/obd/scanEngine.ts` is responsible for:

1. Receiving raw OBD values (currently simulated, later real Bluetooth reads)
2. Assembling a typed `ScanResult`
3. Returning it to the calling store (`useScanStore`)

This is the seam where simulated scanning gets swapped for real `react-native-ble-plx` / Web Bluetooth communication — the rest of the app should not need to change.

**Real OBD flow (target state):**
```
Select vehicle → Connect adapter → Read VIN → Read supported PIDs
  → Read DTCs → Read live sensors → Build ScanResult → AI analysis
```

## 8. AI Diagnosis

Input: a `ScanResult`.
Output:
- Meaning (plain-language explanation)
- Possible causes
- Recommended repair
- Difficulty
- Estimated cost
- Safe-to-drive verdict

Rules:
- Must never be hardcoded/stubbed in a way that ignores the actual `ScanResult` input.
- Primary path: call the configured AI provider (Gemini or OpenAI) via `lib/ai`.
- Fallback path: an offline lookup table/database keyed by fault code, used only when the AI call fails or no network/API key is available — this fallback should be clearly labeled as offline/limited in the UI, not presented as equivalent to the AI result.

## 9. AI Assistant (separate from AI Diagnosis)

A conversational feature (`features/assistant/`) for open-ended questions ("What causes rough idle?", "Explain P0420"). It maintains conversation history client-side and is architecturally distinct from the one-shot AI Diagnosis flow — different store, different prompt strategy, though both go through `lib/ai`.

## 10. Database

Local: SQLite. Planned tables:

- `vehicles`
- `scans`
- `fault_codes`
- `maintenance`
- `settings`

Future (cloud phase): `users`, cloud sync tables, backed by PostgreSQL via the Node/Express backend.

All DB access goes through `lib/db` — no raw queries inside components or stores.

## 11. Bluetooth / OBD Support

Target adapters: Vgate iCar Pro (Bluetooth), ELM327, OBDLink (future).

Transport support roadmap: Bluetooth Classic + BLE now, WiFi and USB (desktop) planned. Web uses Web Bluetooth where the browser supports it (Chromium-based only); native apps use `react-native-ble-plx`.

## 12. UX Direction

Dark mode first. Modern, professional, automotive — not cartoonish. Reference points: Tesla UI, OBDeleven, Carly, Apple HIG, Material 3. Rounded cards, generous spacing, smooth animations, premium feel throughout.

## 13. Future Expansion Points (design for these now, build later)

- Accounts + cloud sync
- VIN decoding, parts lookup, OEM repair manuals/videos
- Fleet mode / mechanic mode
- PDF/customer/inspection report export
- Live sensor dashboard (RPM, O2 sensors, misfires, fuel trim, MAF/MAP, etc.)
- Predictive/preventive maintenance scheduling