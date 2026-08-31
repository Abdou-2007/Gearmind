import { getDbClient, type DbRow } from './client';
import { randomUUID } from '../utils/uuid';
import type { ScanResult } from '@/types/scan';

export interface StoredScan {
  id: string;
  vehicleId: string;
  result: ScanResult;
}

function rowToStoredScan(row: DbRow): StoredScan {
  return {
    id: row.id as string,
    vehicleId: row.vehicle_id as string,
    result: JSON.parse(row.scan_json as string) as ScanResult,
  };
}

export const scanRepository = {
  async save(vehicleId: string, result: ScanResult): Promise<StoredScan> {
    const id = randomUUID();
    await getDbClient().execute(
      'INSERT INTO scans (id, vehicle_id, scan_date, scan_json) VALUES (?, ?, ?, ?)',
      [id, vehicleId, result.scanDate, JSON.stringify(result)],
    );
    return { id, vehicleId, result };
  },

  async listForVehicle(vehicleId: string): Promise<StoredScan[]> {
    const rows = await getDbClient().query('SELECT * FROM scans WHERE vehicle_id = ? ORDER BY scan_date DESC', [vehicleId]);
    return rows.map(rowToStoredScan);
  },
};
