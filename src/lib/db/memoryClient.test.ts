import { describe, expect, it } from 'vitest';
import { MemoryDbClient } from './memoryClient';

describe('MemoryDbClient', () => {
  it('cascades scans when a vehicle is deleted', async () => {
    const db = new MemoryDbClient();
    await db.execute('INSERT INTO vehicles VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', ['v1','a','b','p','Brand','Model',2020,'vin','plate',0,'',null,'petrol','manual']);
    await db.execute('INSERT INTO scans VALUES (?, ?, ?, ?)', ['s1','v1','date','{}']);
    await db.execute('DELETE FROM vehicles WHERE id = ?', ['v1']);
    expect(await db.query('SELECT * FROM scans WHERE vehicle_id = ?', ['v1'])).toEqual([]);
  });
});
