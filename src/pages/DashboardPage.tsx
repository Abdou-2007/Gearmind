import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Car, FileText, Wrench, ScanLine, CheckCircle2 } from "lucide-react";
import { useVehicleStore } from "@/store/useVehicleStore"; // assumed existing (garage feature)
import { StatCard } from "@/components/StatCard";
import { VehicleListCard } from "@/components/VehicleListCard";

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

  useEffect(() => {
    loadVehicles?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleStartScan() {
    if (vehicles.length === 0) {
      // TODO: swap for your toast/snackbar primitive if the repo has one.
      window.alert("Please add a vehicle before starting a scan.");
      return;
    }
    navigate("/scan/select-vehicle");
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
      <div>
        <p className="text-lg">Welcome Back 👋</p>
        <h1 className="text-4xl font-bold">{PLACEHOLDER_USER_NAME}</h1>
      </div>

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
