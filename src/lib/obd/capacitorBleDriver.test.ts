import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { BleClient, type BleService } from '@capacitor-community/bluetooth-le';
import { CapacitorObdBleDriver } from './capacitorBleDriver';

vi.mock('@capacitor-community/bluetooth-le', () => ({ BleClient: {
  initialize: vi.fn(), isEnabled: vi.fn(), requestEnable: vi.fn(), requestDevice: vi.fn(),
  connect: vi.fn(), disconnect: vi.fn(), getServices: vi.fn(),
  startNotifications: vi.fn(), stopNotifications: vi.fn(), write: vi.fn(), writeWithoutResponse: vi.fn(),
} }));
const ble = vi.mocked(BleClient);
let notify: (value: DataView) => void;
let lost: () => void;
let commands: string[];
let answer: (command: string) => string | null;
const value = (text: string) => new DataView(new TextEncoder().encode(text).buffer);
const services = (withoutResponse = false): BleService[] => [{ uuid: 'service', characteristics: [{
  uuid: 'uart', properties: { write: !withoutResponse, writeWithoutResponse: withoutResponse, notify: true, broadcast: false, read: false, indicate: false, authenticatedSignedWrites: false }, descriptors: [],
}] }];

beforeEach(() => {
  vi.resetAllMocks(); commands = [];
  answer = command => command === 'ATZ' ? 'ELM327 v2.3\r>' : 'OK\r>';
  ble.isEnabled.mockResolvedValue(true);
  ble.disconnect.mockResolvedValue();
  ble.stopNotifications.mockResolvedValue();
  ble.requestDevice.mockResolvedValue({ deviceId: 'vgate', name: 'Vgate' });
  ble.getServices.mockResolvedValue(services());
  ble.connect.mockImplementation(async (_id, callback) => { lost = () => callback?.('vgate'); });
  ble.startNotifications.mockImplementation(async (_id, _s, _c, callback) => { notify = callback; });
  const write = async function(this: unknown, _id: string, _s: string, _c: string, data: DataView) {
    expect(this).toBe(BleClient); // Regression: unbound methods cannot access this.queue.
    const command = new TextDecoder().decode(data).trim();
    commands.push(command);
    const response = answer(command);
    if (response !== null) notify(value(response));
  };
  ble.write.mockImplementation(write);
  ble.writeWithoutResponse.mockImplementation(write);
});
afterEach(() => { vi.useRealTimers(); });

describe('native BLE connection', () => {
  it.each([false, true])('initializes with writeWithoutResponse=%s and preserves the receiver', async without => {
    ble.getServices.mockResolvedValue(services(without));
    const driver = new CapacitorObdBleDriver();
    expect(await driver.connect()).toBe('Vgate');
    expect(driver.isConnected).toBe(true);
    expect(commands).toEqual(['ATZ', 'ATE0', 'ATL0', 'ATH0', 'ATS1', 'ATCAF1', 'ATSP0']);
    expect(ble.requestDevice).toHaveBeenCalledOnce();
    await driver.disconnect();
    expect(driver.isConnected).toBe(false);
  });
  it('disconnects when service discovery fails before an endpoint exists', async () => {
    ble.getServices.mockRejectedValue(new Error('discovery failed'));
    await expect(new CapacitorObdBleDriver().connect()).rejects.toThrow('discovery failed');
    expect(ble.disconnect).toHaveBeenCalledTimes(2);
  });
  it('disconnects when notifications cannot start', async () => {
    ble.startNotifications.mockRejectedValue(new Error('notifications failed'));
    await expect(new CapacitorObdBleDriver().connect()).rejects.toThrow('notifications failed');
    expect(ble.disconnect).toHaveBeenCalledTimes(2);
  });
  it('rejects a peripheral that does not speak ELM327', async () => {
    answer = () => '?\r>';
    await expect(new CapacitorObdBleDriver().connect()).rejects.toThrow('initialization');
    expect(ble.disconnect).toHaveBeenCalledTimes(2);
  });
  it('assembles fragments and serializes concurrent requests', async () => {
    const driver = new CapacitorObdBleDriver(); await driver.connect(); commands = []; answer = () => null;
    const first = driver.sendCommand('010C'); const second = driver.sendCommand('010D');
    await Promise.resolve(); expect(commands).toEqual(['010C']);
    notify(value('41 0C 1A')); notify(value(' F8\r>'));
    expect(await first).toBe('41 0C 1A F8');
    await Promise.resolve(); expect(commands).toEqual(['010C', '010D']);
    notify(value('41 0D 00\r>')); expect(await second).toBe('41 0D 00');
    await driver.disconnect();
  });
  it('invalidates queued commands after a timeout instead of accepting a late response', async () => {
    vi.useFakeTimers();
    const driver = new CapacitorObdBleDriver(); await driver.connect(); commands = []; answer = () => null;
    const settled = Promise.allSettled([driver.sendCommand('010C'), driver.sendCommand('010D')]);
    await vi.advanceTimersByTimeAsync(20_001);
    expect((await settled).map(item => item.status)).toEqual(['rejected', 'rejected']);
    notify(value('41 0C 1A F8\r>'));
    expect(commands).toEqual(['010C']); expect(driver.isConnected).toBe(false);
  });
  it('rejects pending commands and notifies the session on remote disconnect', async () => {
    const onDisconnect = vi.fn(); const driver = new CapacitorObdBleDriver(onDisconnect);
    await driver.connect(); answer = () => null;
    const request = driver.sendCommand('010C'); const rejected = expect(request).rejects.toThrow('disconnected');
    await Promise.resolve(); lost(); await rejected;
    expect(driver.isConnected).toBe(false); expect(onDisconnect).toHaveBeenCalledOnce();
  });
  it('retries transient GATT 133 once', async () => {
    ble.connect.mockRejectedValueOnce(new Error('GATT_ERROR 133'));
    const driver = new CapacitorObdBleDriver(); await driver.connect();
    expect(ble.connect).toHaveBeenCalledTimes(2); await driver.disconnect();
  });
});
