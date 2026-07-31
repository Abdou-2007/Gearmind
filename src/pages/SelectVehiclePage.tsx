import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useVehicleStore } from "@/store/useVehicleStore"; // assumed existing (garage feature)
import { VehicleListCard } from "@/components/VehicleListCard";

export default function SelectVehiclePage() {
  const navigate = useNavigate();
  const vehicles = useVehicleStore((s) => s.vehicles);
  const isLoading = useVehicleStore((s) => s.isLoading);
  // If your real store already loads vehicles elsewhere (e.g. on app boot),
  // this is a harmless no-op; otherwise it ensures data is fresh here.
  const loadVehicles = useVehicleStore((s) => s.loadVehicles);

  useEffect(() => {
    loadVehicles?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto max-w-lg space-y-4 p-6">
      <h1 className="text-2xl font-bold">Select Vehicle</h1>

      {isLoading && <p className="text-muted-foreground">Loading vehicles...</p>}

      {!isLoading && vehicles.length === 0 && (
        <p className="text-muted-foreground">No vehicles found.</p>
      )}

      <div className="space-y-3">
        {vehicles.map((vehicle) => (
          <VehicleListCard
            key={vehicle.id}
            vehicle={vehicle}
            onClick={(v) => navigate(`/scan/${v.id}`)}
          />
        ))}
      </div>
    </div>
  );
}
