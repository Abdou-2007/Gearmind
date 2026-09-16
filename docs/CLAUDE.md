# AI Instructions

Project-specific rules for AI coding tools (Claude Code, Cursor, Copilot, etc.) working in this repo. Read this before generating code. Also read `ARCHITECTURE.md` and `CONVENTIONS.md` — this file is the condensed "do/don't" version for quick reference.

---

## Read First

1. `ARCHITECTURE.md` — folder structure, data flow, domain models
2. `CONVENTIONS.md` — naming, component patterns, error/loading handling
3. `CHANGELOG.md` — what's already built vs. still simulated/stubbed

## Project Context

GearMind is a React/TypeScript rebuild of a Flutter OBD-II diagnostic app prototype. The UX/data-model decisions from the Flutter version are final and should be preserved (see `ARCHITECTURE.md`). What's being rebuilt is the implementation, not the product design — don't redesign the app flow, health-score ranges, or data models unless explicitly asked.

## Libraries — Use These

- **Framework:** React + TypeScript, scaffolded with Vite (not CRA)
- **Mobile:** React Native
- **Desktop:** Tauri (Electron only if Tauri is explicitly ruled out for a task)
- **Styling:** Tailwind CSS + shadcn/ui
- **State:** Zustand
- **Routing:** React Router
- **Charts:** Recharts
- **Local DB:** SQLite
- **Backend (when applicable):** Node.js + Express, PostgreSQL for future cloud sync
- **Bluetooth:** `react-native-ble-plx` (native), Web Bluetooth API (web, Chromium-only)
- **AI:** Gemini or OpenAI, behind a provider-agnostic interface in `lib/ai`

## Libraries — Do NOT Use

- Create React App (deprecated, don't scaffold or suggest it)
- Redux / Redux Toolkit (Zustand is the standard — don't introduce a second state library)
- Any heavyweight component library that replaces shadcn/ui (e.g., don't add MUI or Ant Design alongside it)
- Moment.js (use native `Date`/`Intl` or a lightweight alternative if needed)
- Electron, unless a task explicitly says Tauri isn't viable for a given desktop requirement

## Hard Rules

1. **Never hardcode AI Diagnosis output.** The diagnosis feature must always be driven by the actual `ScanResult` input passed to it. If you need a placeholder for UI development, mark it clearly as mock data in a dev-only fixture — never inline fake diagnosis text in the component or store logic itself.
2. **Never bypass the store layer.** Components/pages don't call `lib/obd`, `lib/ai`, or `lib/db` directly — always through a Zustand store action.
3. **Strict TypeScript.** No `any`. No disabling `strict` mode to make something compile faster.
4. **No giant files.** If a generated file is pushing past ~200 lines or doing multiple unrelated jobs, split it into the appropriate `features/`, `components/`, or `lib/` location.
5. **Follow the three-state async pattern** (`idle | loading | success | error`) for anything touching Bluetooth, AI, or the database — see `CONVENTIONS.md` §5.
6. **Don't invent new folders** outside the structure in `ARCHITECTURE.md` §3 without a good reason — if something doesn't fit, ask rather than bolting on a new top-level directory.
7. **Preserve the health-score model exactly**: 90–100 Excellent/green, 70–89 Good/orange, 50–69 Fair/yellow, <50 Poor/red. Don't recalculate or "improve" these thresholds.
8. **Dark-mode-first, premium automotive aesthetic.** Don't default to generic Bootstrap-looking UI — rounded cards, generous spacing, restrained color use tied to health/severity states.

## Testing Expectations

Any generated code touching `lib/obd`, `lib/ai`, or `lib/db` should come with at least a basic unit test. Don't skip tests for "just a prototype" — see `CONVENTIONS.md` §8 for what's actually required vs. optional.

## When Simulating Hardware/AI (current phase)

The Bluetooth scan and AI diagnosis are currently simulated. When working on these features:
- Keep the simulation isolated behind the same interface the real implementation will use (`lib/obd/scanEngine.ts`, `lib/ai/*`), so swapping in real Bluetooth/AI later doesn't require touching UI code.
- Clearly comment simulated/mocked sections as such (`// SIMULATED — replace with real BLE read`).
- Check `CHANGELOG.md` before assuming something is still simulated — it may have already been replaced with real implementation.

## Commit/Change Hygiene

After completing a feature or meaningful change, add an entry to `CHANGELOG.md` following its existing format. Don't skip this — it's how the team (and future AI sessions) track what's real vs. stubbed.

## When Unsure

If a request conflicts with something in `ARCHITECTURE.md`, `CONVENTIONS.md`, or this file, flag the conflict rather than silently picking one side.
---

## Addendum: Landmines & Confirmed Facts from the React Migration

Everything above this line was written before migration work started. Everything
below was learned the hard way during Dashboard/Scan/Settings migration —
confirmed against the real repo, not assumed. Read this section before
touching any of the files named below.

### `src/types/vehicle.ts` — HIGH RISK, has been overwritten 3 times already

Past agent sessions regenerated this file from an incomplete assumption and
silently deleted fields the rest of the codebase depends on (`phone`,
`plateNumber`, `color`, `FuelType`/`TransmissionType` enums, the
`VehicleInput` type). **Never regenerate or "clean up" this file. Only
additive edits, and only after printing its current full content first.**
If a task seems to require changing it, stop and confirm with the user
first, even if the task brief says otherwise.

### Confirmed store/route facts (don't assume common alternatives)

- `useVehicleStore` exposes `vehicles`, `isLoading`, `error`,
  **`loadVehicles`** (not `fetchVehicles`).
- Vehicle details route is `/garage/:id` (not `:vehicleId`). Scan routes
  use `:vehicleId` instead (`/scan/:vehicleId`, `.../results`,
  `.../diagnosis`) — the inconsistent param naming between garage and scan
  is a known wart, not something to silently rename without being asked.
- Zustand is confirmed v4.5.0 (supports `persist` middleware).
- No `lint` script exists in `package.json`. Use `npx tsc --noEmit` and
  `npm run build` as the correctness gate instead.
- shadcn/ui is partially adopted already — `GaragePage.tsx` uses
  `@/components/ui/button` and `@/components/ui/input`. Check
  `src/components/ui/` for what's installed before hand-rolling a
  component shadcn likely already covers.

### Text encoding — write plain ASCII in generated files

Multiple files (including this one, in a few spots above) have mojibake
from an encoding mismatch somewhere in the local toolchain (`â€¢` instead
of `•`, `â€"` instead of `—`). **Always use plain ASCII punctuation in
generated code and docs** — hyphens instead of bullets/em-dashes, `...`
instead of `…`, straight quotes instead of curly ones. This sidesteps the
bug rather than fixing its root cause, which is local to the machine, not
the repo.

### Deliberately unfinished — not bugs, don't "complete" unprompted

- `lib/ai/diagnosisEngine.ts` always falls back to the offline lookup —
  no real provider call wired up yet (intentionally throws in the try
  block). Known, scoped-out gap.
- Settings persist to `localStorage`, not SQLite yet (`lib/db` doesn't
  exist). Marked with a `TODO(db)` comment in `useSettingsStore.ts`.
- Theme toggle correctly applies/removes a `dark` class on `<html>`, but
  no component has light-mode (`dark:`-prefixed) styles yet — switching to
  Light currently looks identical to Dark.
- `assistant/` feature is intentionally dropped — was never built in
  Flutter either. Don't suggest reviving it unless explicitly asked.
- `SelectVehiclePage.tsx` is orphaned (Dashboard's "Start New Scan" now
  routes straight to `/garage`). Known, left as-is for now.
- `/scan/:vehicleId/repair-guide` and `/garage/:id/reports` both render
  the generic `PlaceholderPage` "coming soon" stub — use that same
  component for any future unbuilt route instead of a dead link.

### Current route map (keep updated as routes change)

```
/                              DashboardPage
/garage                        GaragePage
/garage/add                    AddVehiclePage
/garage/:id                    VehicleDetailsPage
/garage/:id/edit               EditVehiclePage
/garage/:id/reports            VehicleReportsPage (placeholder)
/scan/:vehicleId                ScanPage
/scan/:vehicleId/results        ScanResultsPage
/scan/:vehicleId/diagnosis      AIDiagnosisPage
/scan/:vehicleId/repair-guide   RepairGuidePage (placeholder)
/scan/select-vehicle            SelectVehiclePage (orphaned, unused)
/settings                       SettingsPage
*                                Navigate to /garage (must stay last route)
```

### Operating discipline (in addition to the Hard Rules above)

1. Read a file's real current content before editing it — never
   regenerate from memory, especially `vehicle.ts`, `App.tsx`,
   `tailwind.config.js`.
2. Never delete a file unless explicitly asked for that specific file in
   the current conversation. Use `git rm`, not a raw filesystem delete.
3. Additive edits to shared files only — add what's needed, don't
   reformat or reorder surrounding code you weren't asked to touch.
4. Run `git status` before starting and after every step; anything
   changed outside task scope means stop and report, not continue.
5. Show diffs before treating a step as done — don't summarize a diff as
   "done" without it actually being reviewed.
6. If a task's assumptions don't match the real repo, stop and report the
   conflict rather than silently adapting.
7. Commit by explicit filename, never `git add .`.
8. Manual browser verification is the user's job — an SPA's HTML shell
   (via `curl` or similar) tells you nothing about whether it actually
   renders; don't claim something is "verified" without it being clicked
   through in a real browser.

**Keep this addendum updated.** When a task changes a store's shape, adds
a route, retires a page, or uncovers another landmine, add it here in the
same session.

### Vgate BLE connection follow-up

- Native BLE remains in `capacitorBleDriver.ts`; both write modes require the
  BleClient receiver. Do not detach these methods without binding them.
- `useObdStore` owns connection-page orchestration. Missing VIN is a manual
  selection warning, not a reason to discard a working BLE session.
- `useScanStore.currentVehicleId` identifies the owner of `currentScan`.
  Results and diagnosis routes must check it before using scan data.
- `elmPayloads.ts` parses ATH0/ATS1/ATCAF1 output. CAN DTC parsing uses ATDPN
  protocol information; do not infer count bytes from fault data.
- A timed-out ELM request invalidates the session so a late prompt cannot fulfill
  another command. Reconnect with a fresh driver.
