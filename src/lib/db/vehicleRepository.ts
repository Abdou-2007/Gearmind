import { getDbClient, type DbRow } from "./client";
import { randomUUID } from "../utils/uuid";
import type { Vehicle, VehicleInput } from "../../types/vehicle";
import type { FuelType, TransmissionType } from "../../types/enums";

function rowToVehicle(row: DbRow): Vehicle {
  return {
    id: row.id as string,
    firstName: row.first_name as string,
    lastName: row.last_name as string,
    phone: row.phone as string,
    brand: row.brand as string,
    model: row.model as string,
    year: row.year as number,
    vin: row.vin as string,
    plateNumber: row.plate_number as string,
    mileage: row.mileage as number,
    engine: (row.engine as string) ?? "",
    color: (row.color as string) ?? undefined,
    fuelType: row.fuel_type as FuelType,
    transmission: row.transmission as TransmissionType,
  };
}

export const vehicleRepository = {
  async list(): Promise<Vehicle[]> {
    const db = getDbClient();
    const rows = await db.query("SELECT * FROM vehicles ORDER BY brand, model");
    return rows.map(rowToVehicle);
  },

  async getById(id: string): Promise<Vehicle | null> {
    const db = getDbClient();
    const rows = await db.query("SELECT * FROM vehicles WHERE id = ? LIMIT 1", [id]);
    return rows[0] ? rowToVehicle(rows[0]) : null;
  },

  async add(input: VehicleInput): Promise<Vehicle> {
    const db = getDbClient();
    const id = randomUUID();
    await db.execute(
      `INSERT INTO vehicles
        (id, first_name, last_name, phone, brand, model, year, vin, plate_number, mileage, engine, color, fuel_type, transmission)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.firstName,
        input.lastName,
        input.phone,
        input.brand,
        input.model,
        input.year,
        input.vin,
        input.plateNumber,
        input.mileage,
        input.engine,
        input.color ?? null,
        input.fuelType,
        input.transmission,
      ]
    );
    return { id, ...input };
  },

  async update(vehicle: Vehicle): Promise<void> {
    const db = getDbClient();
    await db.execute(
      `UPDATE vehicles SET
        first_name = ?, last_name = ?, phone = ?, brand = ?, model = ?, year = ?, vin = ?,
        plate_number = ?, mileage = ?, engine = ?, color = ?, fuel_type = ?, transmission = ?
       WHERE id = ?`,
      [
        vehicle.firstName,
        vehicle.lastName,
        vehicle.phone,
        vehicle.brand,
        vehicle.model,
        vehicle.year,
        vehicle.vin,
        vehicle.plateNumber,
        vehicle.mileage,
        vehicle.engine,
        vehicle.color ?? null,
        vehicle.fuelType,
        vehicle.transmission,
        vehicle.id,
      ]
    );
  },

  async remove(id: string): Promise<void> {
    const db = getDbClient();
    await db.execute("DELETE FROM vehicles WHERE id = ?", [id]);
  },
};
