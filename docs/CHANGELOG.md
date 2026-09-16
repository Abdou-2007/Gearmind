# Changelog

## Unreleased

### Fixed - Vgate BLE connection and scan recovery

- Preserve the BLE client's method receiver for both characteristic write modes.
- Use the in-app adapter chooser, validate ELM327 initialization, and configure
  explicit response formatting without assuming hardware-specific UUIDs.
- Clean up failed initialization, invalidate queued commands after timeout or
  disconnect, and retry transient Android GATT 133 once.
- Decode legacy and numbered CAN VIN responses; permit manual vehicle selection
  when VIN is unsupported while still rejecting transport failures.
- Parse CAN DTC counts and multiple ECU responses, include the freeze-frame index,
  and reject scans without valid ECU readiness and stored-code responses.
- Join duplicate scan starts, await persistence, associate results with a vehicle,
  and suppress result navigation after leaving the scan page.
- Add transport, framing, diagnostic, and store regression tests.


### Added

- Android Capacitor project that packages the existing GearMind React UI.
- Native BLE transport for Vgate iCar 4.0 / ELM327 adapters, including runtime
  Bluetooth permissions, device selection, GATT discovery, ELM327 initialization,
  serialized commands, and response buffering.
- Native scan path that reads standard engine PIDs, voltage, and DTCs while
  retaining the existing web simulation for browser development.
- A generic OBD-II fault-code catalogue for common powertrain DTCs, with clear
  handling for uncatalogued manufacturer-specific codes.
- Standard ELM327 diagnostic coverage for supported-PID discovery, readiness
  status, stored/pending/permanent DTCs, freeze-frame trigger codes, and ECU
  calibration ID.
- A confirmation-protected generic OBD-II code-clearing action. It is limited
  to standard emissions DTCs and never performs manufacturer module coding.
- Android Bluetooth-settings handoff for pairing the Vgate adapter before
  GearMind connects to it.
- Persistent English, French, and Arabic language preference with Arabic RTL
  document layout.
- Printable diagnostic reports in English, French, and Arabic.

### Changed

- The Android scan journey now connects to the Vgate adapter before a vehicle
  is selected and keeps that connection open for the scan.

All notable changes to GearMind are logged here. Format loosely follows [Keep a Changelog](https://keepachangelog.com/); dates in `YYYY-MM-DD`.

Use this to track not just what was built, but **what's real vs. simulated/stubbed** — that distinction matters a lot for this project.

---

## [Unreleased]

### Added
- Project scaffolded with Vite + React + TypeScript
- Tailwind CSS + shadcn/ui installed and configured
- Base folder structure established (`components/`, `features/`, `hooks/`, `lib/`, `pages/`, `store/`, `types/`)

### Notes
- Migrating design/UX decisions from the completed Flutter prototype (see `ARCHITECTURE.md`) — no product redesign, implementation only.
- OBD Bluetooth communication: **not yet implemented**, will be simulated initially via `lib/obd/scanEngine.ts`.
- AI Diagnosis: **not yet implemented**, will be simulated/stubbed behind the real interface until a provider (Gemini/OpenAI) is wired up.

---

## [2026-08-05]

### Added
- `MemoryDbClient` fallback database implementation in `src/lib/db/memoryClient.ts`

### Fixed
- App mounting failure / blank screen when SQLite WASM fails to load: `bootstrapDb` now catches errors and falls back to `MemoryDbClient`, and `main.tsx` ensures React mounts regardless of promise state

---

## [2026-08-02]

### Added
- Generic `PlaceholderPage` component for routes that aren't built yet
- `RepairGuidePage` stub at `/scan/:vehicleId/repair-guide`
- `VehicleReportsPage` stub at `/garage/:id/reports`

### Fixed
- Dead-end navigation: "Open Repair Guide" (AI Diagnosis page) previously pointed to a route that didn't exist
- Dead-end navigation: a vehicle-details "Reports" link previously pointed to a route that didn't exist

### Changed
- Documented migration landmines and confirmed repo facts as an addendum in `docs/CLAUDE.md`

## [2026-08-01]

### Added
- Settings page (`/settings`): theme, units, AI provider, and Bluetooth auto-connect preferences, persisted via `localStorage` as an interim measure
- `useThemeSync` hook — applies the theme preference to `<html>` via Tailwind's class-based dark mode strategy

### Changed
- `DashboardPage` promoted to the `/` route; `HomePage` retired
- "Start New Scan" now navigates directly to `/garage` instead of showing an alert when no vehicles exist

### Notes
- Theme preference is stored and applied correctly, but no component has light-mode (`dark:`-prefixed) styles yet — switching to Light currently looks identical to Dark
- Settings persistence is `localStorage`, not SQLite — `lib/db` doesn't exist yet

## [2026-07-31]

### Added
- Dashboard page: stat cards, recent-vehicles list, start-scan entry point
- `SelectVehiclePage` for choosing a vehicle before scanning
- Reusable `StatCard` and `VehicleListCard` components

## [2026-07-29]

### Added
- Garage feature: vehicle list/search, add vehicle, vehicle details, edit vehicle
- Scan feature: simulated OBD scan flow (`ScanPage`, `ScanResultsPage`), typed `ScanResult`/`FaultCode` models, `useScanStore`
- AI Diagnosis feature: `AIDiagnosisPage`, `useDiagnosisStore`, offline fallback lookup table

### Simulated → Real
- No change yet — OBD scan and AI Diagnosis remain simulated/stubbed, same as noted under [Unreleased]

---

## Template for new entries

```md
## [YYYY-MM-DD]

### Added
- 

### Changed
- 

### Fixed
- 

### Simulated → Real
- (note when a previously-simulated feature, e.g. Bluetooth scan or AI diagnosis, becomes a real implementation)

```
