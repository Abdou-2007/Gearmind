# Changelog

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