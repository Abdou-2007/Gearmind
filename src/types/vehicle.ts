import type { FuelType, TransmissionType } from "./enums";

/**
 * NOTE: This extends the `Vehicle` interface documented in ARCHITECTURE.md.
 * The original doc only had brand/model/year/vin/mileage/fuelType/transmission/engine.
 * The Flutter prototype also persisted owner info (firstName/lastName/phone) and
 * plateNumber. Carrying those over here — update ARCHITECTURE.md to match this.
 */
export interface Vehicle {
  id: string;

  // Owner
  firstName: string;
  lastName: string;
  phone: string;

  // Vehicle
  brand: string;
  model: string;
  year: number;
  vin: string;
  plateNumber: string;
  mileage: number;
  engine: string;
  color?: string;

  fuelType: FuelType;
  transmission: TransmissionType;

  photoUrl?: string; // future
  ownerId?: string; // future (cloud accounts)
}

/** Shape used when creating/editing a vehicle, before an id is assigned. */
export type VehicleInput = Omit<Vehicle, "id">;
