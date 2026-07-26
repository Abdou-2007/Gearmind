# Conventions

Naming rules, component patterns, and how we handle errors/loading state. Consistency here matters more than personal preference — follow these even if you'd do it differently on a greenfield project.

---

## 1. File & Folder Naming

- Components: `PascalCase.tsx` — `VehicleCard.tsx`, `HealthGauge.tsx`
- Hooks: `camelCase.ts`, always prefixed `use` — `useScanProgress.ts`
- Stores: `camelCase.ts`, suffixed `Store` — `vehicleStore.ts` (exports `useVehicleStore`)
- Types: `camelCase.ts` grouped by domain — `types/vehicle.ts`, `types/scan.ts`
- Lib modules: `camelCase.ts` — `scanEngine.ts`, `obdParser.ts`
- Test files: co-located, `*.test.ts(x)` next to the file they test

Feature folders (`features/<name>/`) each own their own `components/`, `hooks/`, and `store` (or a slice of a store) — don't reach into another feature's internals directly. Share via `types/` or `lib/`.

## 2. Component Patterns

- **Function components only.** No class components.
- One component per file. Default export the component, named exports for small helper types local to that file.
- Props are always typed with an explicit `interface Props { ... }` — no inline object types for anything non-trivial.
- Presentational vs. container split: components in `components/` should be as "dumb" as possible (props in, JSX out). Data-fetching/store access happens in `features/` or `pages/`.
- Keep components small. If a component exceeds ~150–200 lines or is doing more than one clear job, split it.

```tsx
interface VehicleCardProps {
  vehicle: Vehicle;
  onSelect: (id: string) => void;
}

export default function VehicleCard({ vehicle, onSelect }: VehicleCardProps) {
  return (
    <div
      className="rounded-2xl p-4 bg-card hover:bg-card/80 transition"
      onClick={() => onSelect(vehicle.id)}
    >
      <h3 className="text-lg font-semibold">{vehicle.brand} {vehicle.model}</h3>
      <p className="text-sm text-muted-foreground">{vehicle.year} · {vehicle.vin}</p>
    </div>
  );
}
```

## 3. Styling

- Tailwind utility classes only for layout/spacing/color — no ad-hoc inline `style={}` unless it's a computed value (e.g., dynamic gauge percentage/color).
- Use shadcn/ui components as the base for buttons, dialogs, inputs, etc. — don't hand-roll a component shadcn already provides.
- Follow the dark-mode-first, premium/automotive aesthetic described in `ARCHITECTURE.md` §12: rounded-2xl cards, generous padding, subtle borders/shadows over harsh outlines.
- Health/severity colors are centralized in one place (e.g. `lib/utils/health.ts`) — don't re-implement the 90/70/50 threshold logic in multiple components.

## 4. State Management (Zustand)

- One store per domain (see `ARCHITECTURE.md` §5). Don't add unrelated state to an existing store just because it's convenient.
- Stores expose **actions**, components never call `set()` directly from outside the store file.
- Use selectors to avoid over-rendering:

```tsx
// good — only re-renders when vehicles array changes
const vehicles = useVehicleStore((s) => s.vehicles);

// avoid — re-renders on any store change
const store = useVehicleStore();
```

## 5. Error & Loading States

Every async operation (Bluetooth connect, AI call, DB query) follows the same three-state shape:

```ts
type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: string };
```

- Stores hold this shape per async operation (e.g. `scanStatus: AsyncState<ScanResult>`), not separate `isLoading`/`error` booleans scattered around.
- UI must handle all four states explicitly — no silent failures. If an AI call fails, show a clear error and (where applicable) fall back per `ARCHITECTURE.md` §8, labeling the fallback as such.
- Bluetooth/connection errors should be human-readable ("Couldn't connect to adapter — make sure it's powered on and in range"), never raw exception text shown to the user.

## 6. TypeScript Rules

- `strict: true` in `tsconfig.json`, no exceptions.
- No `any`. Use `unknown` + narrowing if the shape is genuinely unknown.
- Shared domain types live in `types/`, imported from there — don't redefine `Vehicle` or `ScanResult` locally in a component.
- Prefer `interface` for object shapes, `type` for unions/aliases.

## 7. Imports & Structure

- Absolute imports from `src/` (configure via `tsconfig` + Vite alias) — avoid `../../../../lib/obd`.
- Order: external packages → internal absolute imports → relative imports → styles.
- No default exports for utility functions/hooks — named exports only (easier for tooling/refactors). Components remain default-exported (see §2).

## 8. Testing Expectations

- Business logic in `lib/` (OBD parsing, health score calculation, AI prompt building) must have unit tests — this is the code most likely to silently break.
- Zustand store actions get tested independent of React (call the action, assert state).
- UI components: light smoke/interaction tests (React Testing Library) for anything with non-trivial logic (forms, conditional rendering by severity/health). Skip tests for pure presentational components with no logic.
- No feature is "done" if it touches `lib/obd`, `lib/ai`, or `lib/db` and has zero tests.

## 9. Commit / PR Hygiene

- Small, single-purpose commits. Reference the feature folder touched.
- Update `CHANGELOG.md` for any user-facing change or completed milestone (see that file for format).