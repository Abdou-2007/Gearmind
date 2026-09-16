import type { DbClient, DbRow } from "./client";

export class MemoryDbClient implements DbClient {
  private vehicles = new Map<string, DbRow>();
  private scans = new Map<string, DbRow>();

  async query<T = DbRow>(sql: string, _params: unknown[] = []): Promise<T[]> {
    if (sql.toLowerCase().includes("from vehicles")) {
      return Array.from(this.vehicles.values()) as T[];
    }
    if (sql.toLowerCase().includes("from scans")) {
      const [vehicleId] = _params as [string];
      return Array.from(this.scans.values()).filter((scan) => scan.vehicle_id === vehicleId) as T[];
    }
    return [];
  }

  async execute(sql: string, params: unknown[] = []): Promise<{ insertId?: number; rowsAffected: number }> {
    const cleanSql = sql.trim().toUpperCase();

    if (cleanSql.startsWith("INSERT INTO VEHICLES")) {
      const [
        id,
        first_name,
        last_name,
        phone,
        brand,
        model,
        year,
        vin,
        plate_number,
        mileage,
        engine,
        color,
        fuel_type,
        transmission,
      ] = params as [string, string, string, string, string, string, number, string, string, number, string, string | null, string, string];

      this.vehicles.set(id, {
        id,
        first_name,
        last_name,
        phone,
        brand,
        model,
        year,
        vin,
        plate_number,
        mileage,
        engine,
        color,
        fuel_type,
        transmission,
      });
    } else if (cleanSql.startsWith("INSERT INTO SCANS")) {
      const [id, vehicle_id, scan_date, scan_json] = params as [string, string, string, string];
      this.scans.set(id, { id, vehicle_id, scan_date, scan_json });
    } else if (cleanSql.startsWith("UPDATE VEHICLES")) {
      const [
        first_name,
        last_name,
        phone,
        brand,
        model,
        year,
        vin,
        plate_number,
        mileage,
        engine,
        color,
        fuel_type,
        transmission,
        id,
      ] = params as [string, string, string, string, string, string, number, string, string, number, string, string | null, string, string, string];

      this.vehicles.set(id, {
        id,
        first_name,
        last_name,
        phone,
        brand,
        model,
        year,
        vin,
        plate_number,
        mileage,
        engine,
        color,
        fuel_type,
        transmission,
      });
    } else if (cleanSql.startsWith("DELETE FROM VEHICLES")) {
      const [id] = params as [string];
      this.vehicles.delete(id);
      for (const [scanId, scan] of this.scans) {
        if (scan.vehicle_id === id) this.scans.delete(scanId);
      }
    }

    return { rowsAffected: 1 };
  }
}
