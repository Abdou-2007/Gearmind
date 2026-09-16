import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useObdStore } from './useObdStore';
import { connectObdAdapter, disconnectObdAdapter, getConnectedObdDriver, readConnectedVehicleVin } from '@/lib/obd/obdSession';
vi.mock('@/lib/obd/obdSession', () => ({ connectObdAdapter: vi.fn(), disconnectObdAdapter: vi.fn(), getConnectedObdDriver: vi.fn(), readConnectedVehicleVin: vi.fn() }));
vi.mock('@capacitor-community/bluetooth-le', () => ({ BleClient: { openBluetoothSettings: vi.fn() } }));
beforeEach(() => { vi.resetAllMocks(); useObdStore.getState().cancel(); vi.mocked(connectObdAdapter).mockResolvedValue('Vgate'); });
describe('connection orchestration', () => {
  it('continues with manual selection when VIN is unsupported', async () => {
    vi.mocked(readConnectedVehicleVin).mockRejectedValue(new Error('VIN unavailable'));
    expect(await useObdStore.getState().connect()).toBe(true);
    expect(useObdStore.getState()).toMatchObject({ status: 'success', adapterName: 'Vgate', vin: null });
    expect(useObdStore.getState().warning).toContain('manually');
  });
  it('does not treat a dropped connection as unsupported VIN', async () => {
    vi.mocked(readConnectedVehicleVin).mockRejectedValue(new Error('disconnected'));
    vi.mocked(getConnectedObdDriver).mockImplementation(() => { throw new Error('disconnected'); });
    expect(await useObdStore.getState().connect()).toBe(false);
    expect(useObdStore.getState().status).toBe('error');
  });
  it('suppresses completion after leaving the connection page', async () => {
    let finish!: (name: string) => void;
    vi.mocked(connectObdAdapter).mockReturnValue(new Promise(resolve => { finish = resolve; }));
    const pending = useObdStore.getState().connect();
    useObdStore.getState().cancel(); finish('Vgate');
    expect(await pending).toBe(false);
    expect(useObdStore.getState().status).toBe('idle');
    expect(disconnectObdAdapter).toHaveBeenCalled();
  });
});
