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