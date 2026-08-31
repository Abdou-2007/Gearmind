import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Car, FileText, Wrench, ScanLine, CheckCircle2, Languages } from "lucide-react";
import { useVehicleStore } from "@/store/useVehicleStore"; // assumed existing (garage feature)
import { useSettingsStore } from "@/store/useSettingsStore";
import { StatCard } from "@/components/StatCard";
import { VehicleListCard } from "@/components/VehicleListCard";
import gearmindLogo from '@/assets/gearmind-logo.png';

// TODO: replace with the real signed-in user's name once the Accounts
// feature (ARCHITECTURE.md §13) exists. Kept as a literal placeholder to
// preserve current app behavior, not meant to stay hardcoded long-term.
const PLACEHOLDER_USER_NAME = "Abdou";

export default function DashboardPage() {
  const navigate = useNavigate();

  const vehicles = useVehicleStore((s) => s.vehicles);
  const isLoading = useVehicleStore((s) => s.isLoading);
  const error = useVehicleStore((s) => s.error);
  const loadVehicles = useVehicleStore((s) => s.loadVehicles);
  const language = useSettingsStore((s) => s.language);
  const setLanguage = useSettingsStore((s) => s.setLanguage);

  useEffect(() => {
    loadVehicles?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleStartScan() {
    navigate('/connect-adapter');
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-muted-foreground">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-destructive">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 p-6">
      <div className="flex justify-end">
        <label className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-100">
          <Languages className="h-4 w-4 text-blue-400" />
          <select
            aria-label="App language"
            value={language}
            onChange={(event) => setLanguage(event.target.value as typeof language)}
            className="bg-transparent outline-none"
          >
            <option value="en" className="bg-slate-900">EN</option>
            <option value="fr" className="bg-slate-900">FR</option>
            <option value="ar" className="bg-slate-900">العربية</option>
          </select>
        </label>
      </div>
      <div>
        <p className="text-lg">Welcome Back 👋</p>
        <h1 className="text-4xl font-bold">{PLACEHOLDER_USER_NAME}</h1>
      </div>

      <img
        src={gearmindLogo}
        alt="GearMind"
        className="mx-auto h-36 w-36 rounded-3xl border border-blue-500/20 object-cover shadow-[0_0_36px_rgba(14,165,233,0.2)]"
      />

      <div className="flex gap-3">
        <StatCard title="Vehicles" value={String(vehicles.length)} icon={Car} />
        {/* Reports/Repairs are static until the history/maintenance stores
            exist (ARCHITECTURE.md §13) — do not fabricate real numbers here. */}
        <StatCard title="Reports" value="0" icon={FileText} />
        <StatCard title="Repairs" value="0" icon={Wrench} />
      </div>

      <button
        onClick={handleStartScan}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 text-lg font-semibold text-primary-foreground"
      >
        <ScanLine className="h-5 w-5" />
        START NEW SCAN
      </button>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Recent Vehicles</h2>

        {vehicles.length === 0 ? (
          <div className="rounded-xl border p-5 text-muted-foreground">
            No vehicles added yet.
          </div>
        ) : (
          <div className="space-y-3">
            {vehicles.slice(0, 3).map((vehicle) => (
              <VehicleListCard
                key={vehicle.id}
                vehicle={vehicle}
                trailing={`${vehicle.mileage} km`}
                subtitle={
                  vehicle.firstName || vehicle.lastName
                    ? `Owner: ${vehicle.firstName ?? ""} ${vehicle.lastName ?? ""}`.trim()
                    : undefined
                }
                onClick={(v) => navigate(`/garage/${v.id}`)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Critical Alerts</h2>
        {/* TODO: wire to real fault/history data once available — do not
            hardcode a "healthy" verdict once alerts are real. */}
        <div className="flex items-center gap-2 rounded-xl border p-5">
          <CheckCircle2 className="h-5 w-5 text-green-500" />
          <span>Everything looks healthy</span>
        </div>
      </section>
    </div>
  );
}
