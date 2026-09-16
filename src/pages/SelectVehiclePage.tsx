import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useVehicleStore } from "@/store/useVehicleStore"; // assumed existing (garage feature)
import { VehicleListCard } from "@/components/VehicleListCard";
import { Capacitor } from '@capacitor/core';
import { useObdStore } from '@/store/useObdStore';

export default function SelectVehiclePage() {
  const navigate = useNavigate();
  const { adapterName, vin: ecuVin, warning } = useObdStore();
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
      {Capacitor.isNativePlatform() && (
        <p className="rounded-xl border border-green-500/20 bg-green-950/30 p-3 text-sm text-green-200">
          Connected to {adapterName ?? 'adapter'}. ECU VIN: {ecuVin ?? 'reading unavailable'}. Choose the vehicle to scan.
        </p>
      )}

      {warning && <p className="text-sm text-amber-300">{warning}</p>}
      <button onClick={() => navigate('/garage/add')} className="rounded-xl bg-blue-600 px-4 py-3 font-semibold">Add vehicle</button>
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
