import { Car, ChevronRight } from "lucide-react";
import type { Vehicle } from "@/types/vehicle";

interface VehicleListCardProps {
  vehicle: Vehicle;
  onClick?: (vehicle: Vehicle) => void;
  /** e.g. "123,000 km" shown on the right. Omit to show a chevron instead. */
  trailing?: string;
  /** Extra line under the year, e.g. an owner name. */
  subtitle?: string;
}

export function VehicleListCard({ vehicle, onClick, trailing, subtitle }: VehicleListCardProps) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(vehicle)}
      disabled={!onClick}
      className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left ${
        onClick ? "hover:bg-muted/50 cursor-pointer" : "cursor-default"
      }`}
    >
      <Car className="h-6 w-6 shrink-0 text-muted-foreground" />
      <div className="flex-1">
        <p className="font-semibold">
          {vehicle.brand} {vehicle.model}
        </p>
        <p className="text-sm text-muted-foreground">{vehicle.year}</p>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {trailing ? (
        <span className="text-sm font-semibold text-muted-foreground">{trailing}</span>
      ) : (
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      )}
    </button>
  );
}
