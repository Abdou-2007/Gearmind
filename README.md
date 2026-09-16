# GearMind

**Professional diagnostics made simple.**

GearMind is an AI-powered automotive diagnostic platform. It reads OBD-II data from Bluetooth adapters, explains fault codes in plain language, generates AI-assisted repair guidance, and tracks vehicle health and maintenance over time — aiming to compete with tools like Carly, Car Scanner, Torque Pro, FIXD, and OBDeleven.

This repo is the React/TypeScript rebuild of the original Flutter prototype. The Flutter code was discarded, but the UX decisions, data models, and app flow it established are preserved — see `ARCHITECTURE.md`.

---

## Status

🚧 **Active migration** — Flutter prototype complete, rebuilding on React + TypeScript. Bluetooth communication and AI diagnosis are currently simulated/mocked; see `CHANGELOG.md` for what's real vs. stubbed.

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend | React + TypeScript (Vite) |
| Mobile | React Native |
| Desktop | Tauri (preferred) / Electron (fallback) |
| Styling | Tailwind CSS + shadcn/ui |
| State | Zustand |
| Routing | React Router |
| Charts | Recharts |
| Local DB | SQLite |
| Backend (future) | Node.js + Express + PostgreSQL |
| Bluetooth | react-native-ble-plx (mobile) / Web Bluetooth (web) |
| AI | Gemini / OpenAI |

## Getting Started

```bash
# clone and install
git clone <repo-url> gearmind
cd gearmind
npm install

# run dev server
npm run dev

# build for production
npm run build
```

## Android

GearMind now ships as a Capacitor Android application, preserving the React UI
and routes used by the web build. On Android it uses native Bluetooth Low
Energy for the Vgate iCar 4.0 rather than browser Web Bluetooth.

1. Install Android Studio and its bundled JDK, then open the `android/` folder.
2. Connect an Android phone with USB debugging enabled (or create an emulator).
3. Run `npm run android:open`, then use Android Studio's **Run** action.

After any web-app change, run `npm run android:sync` before running the Android
project. Android requires the Nearby Devices permission at first adapter scan.
The first scan intentionally presents a device chooser, discovers the adapter's
actual GATT service/characteristic pair, and then sends standard ELM327 commands.
This avoids relying on unverified UUIDs across Vgate iCar hardware revisions.

Close other OBD apps before connecting. Choose the Vgate in GearMind's in-app
BLE chooser. A vehicle that does not report its VIN can still be selected
manually. If communication times out, reconnect the adapter before retrying.

Bluetooth regression tests can be run with:

```bash
npx vitest run --pool forks --poolOptions.forks.singleFork
```

These tests simulate BLE notifications and failures; a physical Android/Vgate
check is still needed to validate a particular adapter's GATT layout.


### Requirements

- Node.js 18+
- npm 9+
- A Chromium-based browser if testing Web Bluetooth (Web Bluetooth is not supported in Firefox/Safari)

### Environment Variables

Create a `.env.local` in the project root:

```
VITE_AI_PROVIDER=openai          # or "gemini"
VITE_OPENAI_API_KEY=
VITE_AI_PROXY_URL=
```

Never commit real keys. `.env.local` is gitignored.

## Project Structure

See `ARCHITECTURE.md` for the full breakdown. Quick overview:

```
src/
  components/   # reusable, presentation-only UI pieces
  features/     # one folder per feature domain (garage, scan, diagnosis, etc.)
  hooks/        # shared custom hooks
  lib/          # utils, API clients, OBD/Bluetooth helpers
  pages/        # route-level components
  store/        # zustand stores
  types/        # shared TS types/interfaces
  App.tsx
  main.tsx
```

## Core App Flow

```
Dashboard → Garage → Vehicle Details → Connect OBD Adapter
  → Scan → Scan Results → AI Diagnosis → Repair Guide → Scan History
```

## Docs

- `ARCHITECTURE.md` — folder structure, data flow, state management, data models
- `CONVENTIONS.md` — naming, component patterns, error/loading state handling
- `AI_INSTRUCTIONS.md` — rules for AI coding tools working in this repo (libraries to use/avoid, style, testing expectations)
- `CHANGELOG.md` — running log of what's been built

## Contributing / Working Style

This project favors quality over speed. Every feature should be scalable and typed; avoid quick hacks that block future expansion (see "Project Philosophy" in `ARCHITECTURE.md`). If you're using an AI coding assistant, point it at `AI_INSTRUCTIONS.md` first.
