import { create } from 'zustand';
import { BleClient } from '@capacitor-community/bluetooth-le';
import { connectObdAdapter, disconnectObdAdapter, getConnectedObdDriver, readConnectedVehicleVin } from '@/lib/obd/obdSession';

interface ObdState {
  status: 'idle' | 'loading' | 'success' | 'error';
  adapterName: string | null;
  vin: string | null;
  warning: string | null;
  error: string | null;
  connect: () => Promise<boolean>;
  cancel: () => void;
  openSettings: () => Promise<void>;
}
let generation = 0;
export const useObdStore = create<ObdState>((set, get) => ({
  status: 'idle', adapterName: null, vin: null, warning: null, error: null,
  connect: async () => {
    if (get().status === 'loading') return false;
    const request = ++generation;
    set({ status: 'loading', error: null, warning: null, vin: null, adapterName: null });
    try {
      const adapterName = await connectObdAdapter();
      let vin: string | null = null;
      let warning: string | null = null;
      try { vin = await readConnectedVehicleVin(); }
      catch {
        // Unsupported VIN is not a transport failure. A lost connection still fails.
        getConnectedObdDriver();
        warning = 'The vehicle did not provide a VIN. Select your vehicle manually to continue.';
      }
      if (request !== generation) return false;
      set({ status: 'success', adapterName, vin, warning });
      return true;
    } catch (error) {
      if (request === generation) set({ status: 'error', error: connectionMessage(error) });
      return false;
    }
  },
  cancel: () => {
    generation++;
    set({ status: 'idle', adapterName: null, vin: null, warning: null, error: null });
    void disconnectObdAdapter();
  },
  openSettings: async () => {
    try { await BleClient.openBluetoothSettings(); }
    catch { set({ error: 'Open your phone settings and turn Bluetooth on, then return here.' }); }
  },
}));

export function connectionMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (/cancel/i.test(message)) return 'Adapter selection was cancelled. Choose Connect adapter to try again.';
  if (/permission|denied/i.test(message)) return 'Allow Nearby devices permission in phone settings, then try again.';
  if (/answer|timed out|timeout/i.test(message)) return 'The adapter did not respond. Turn the ignition on, close other OBD apps, and reconnect.';
  if (/initialization|service|compatible/i.test(message)) return 'The selected device could not initialize as an OBD adapter. Choose your Vgate BLE adapter and try again.';
  if (/disconnected|not connected/i.test(message)) return 'The adapter disconnected. Check its power and reconnect.';
  return 'Could not connect. Turn Bluetooth on, power the Vgate adapter, close other OBD apps, and try again.';
}
