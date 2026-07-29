import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, ChevronRight } from "lucide-react";
import { useVehicleStore } from "../../store/useVehicleStore";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getBrandLogo } from "./utils/brandLogo";

export function GaragePage() {
  const navigate = useNavigate();
  const { vehicles, isLoading, error, loadVehicles } = useVehicleStore();
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return vehicles;
    return vehicles.filter((car) =>
      [car.brand, car.model, car.firstName, car.lastName, car.plateNumber, car.vin].some(
        (field) => field.toLowerCase().includes(q)
      )
    );
  }, [vehicles, search]);

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between p-4">
        <h1 className="text-2xl font-bold">My Garage</h1>
        <Button size="icon" onClick={() => navigate("/garage/add")} aria-label="Add vehicle">
          <Plus className="h-5 w-5" />
        </Button>
      </header>

      <div className="px-4 pb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search vehicle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-xl pl-9"
          />
        </div>
      </div>

      {isLoading && (
        <div className="grid flex-1 place-items-center text-muted-foreground">Loading…</div>
      )}

      {!isLoading && error && (
        <div className="grid flex-1 place-items-center text-destructive">{error}</div>
      )}

      {!isLoading && !error && filtered.length === 0 && (
        <div className="grid flex-1 place-items-center text-muted-foreground">
          No matching vehicles found.
        </div>
      )}

      {!isLoading && !error && filtered.length > 0 && (
        <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
          {filtered.map((car) => (
            <button
              key={car.id}
              onClick={() => navigate(`/garage/${car.id}`)}
              className="flex w-full items-center gap-3 rounded-2xl border bg-card p-3 text-left shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-white">
                <img src={getBrandLogo(car.brand)} alt="" className="h-7 w-7 object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">
                  {car.brand} {car.model}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {car.year} • {car.firstName} {car.lastName}
                </p>
                <p className="text-sm text-muted-foreground">{car.mileage.toLocaleString()} km</p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
