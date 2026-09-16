import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useScanStore } from './useScanStore';
import { runCapacitorScan } from '@/lib/obd/capacitorScanEngine';
import { scanRepository } from '@/lib/db/scanRepository';
import { ScanEngine } from '@/lib/obd/scanEngine';
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => true } }));
vi.mock('@/lib/obd/capacitorScanEngine', () => ({ runCapacitorScan: vi.fn() }));
vi.mock('@/lib/obd/obdSession', () => ({ getConnectedObdDriver: vi.fn(), getConnectedVehicleVin: () => null }));
vi.mock('@/lib/db/scanRepository', () => ({ scanRepository: { save: vi.fn() } }));
beforeEach(() => { vi.resetAllMocks(); useScanStore.getState().resetScan(); });
describe('scan ownership and concurrency', () => {
  it('joins repeated starts and persists only once', async () => {
    const result = ScanEngine.generateScan('test');
    vi.mocked(runCapacitorScan).mockResolvedValue(result);
    await Promise.all([useScanStore.getState().startScan('a', 'test'), useScanStore.getState().startScan('a', 'test')]);
    expect(runCapacitorScan).toHaveBeenCalledOnce(); expect(scanRepository.save).toHaveBeenCalledOnce();
    expect(useScanStore.getState().currentVehicleId).toBe('a');
  });
  it('does not navigate or publish results after reset', async () => {
    const result = ScanEngine.generateScan('test'); let finish!: (value: typeof result) => void;
    vi.mocked(runCapacitorScan).mockReturnValue(new Promise(resolve => { finish = resolve; }));
    const done = vi.fn(); const pending = useScanStore.getState().startScan('a', 'test', done);
    useScanStore.getState().resetScan(); finish(result); await pending;
    expect(done).not.toHaveBeenCalled(); expect(scanRepository.save).not.toHaveBeenCalled();
    expect(useScanStore.getState().currentScan).toBeNull();
  });
  it('surfaces a failed save instead of announcing completion', async () => {
    vi.mocked(runCapacitorScan).mockResolvedValue(ScanEngine.generateScan('test'));
    vi.mocked(scanRepository.save).mockRejectedValue(new Error('Save failed'));
    const done = vi.fn(); await useScanStore.getState().startScan('a', 'test', done);
    expect(done).not.toHaveBeenCalled(); expect(useScanStore.getState().scanError).toBe('Save failed');
  });
});
