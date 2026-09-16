import { create } from 'zustand';
import { Capacitor } from '@capacitor/core';
import { ScanResult } from '@/types/scan';
import { ScanEngine } from '@/lib/obd/scanEngine';
import { runCapacitorScan } from '@/lib/obd/capacitorScanEngine';
import { getConnectedObdDriver, getConnectedVehicleVin } from '@/lib/obd/obdSession';
import { scanRepository } from '@/lib/db/scanRepository';

export const SCAN_STEPS = [
  'Searching for OBD-II adapter...',
  'Connecting...',
  'Adapter Connected',
  'Reading VIN...',
  'Reading ECU...',
  'Reading Engine...',
  'Checking Trouble Codes...',
  'Finalizing Scan...',
  'Scan Complete!',
];

interface ScanState {
  currentScan: ScanResult | null;
  currentVehicleId: string | null;
  isScanning: boolean;
  scanProgress: number; // 0 to 1
  scanStatus: string;
  scanError: string | null;
  startScan: (vehicleId: string, vin: string, onComplete?: (result: ScanResult) => void) => Promise<void>;
  resetScan: () => void;
}

let activeScan: Promise<void> | null = null;
let scanGeneration = 0;
let activeVehicleId: string | null = null;

export const useScanStore = create<ScanState>((set, get) => ({
  currentScan: null, currentVehicleId: null, isScanning: false,
  scanProgress: 0, scanStatus: 'Preparing...', scanError: null,

  startScan: async (vehicleId, vin, onComplete) => {
    if (activeScan && activeVehicleId !== vehicleId) {
      await activeScan;
      return get().startScan(vehicleId, vin, onComplete);
    }
    if (!activeScan) {
      const generation = ++scanGeneration;
      activeVehicleId = vehicleId;
      set({ currentScan: null, currentVehicleId: null, isScanning: true, scanProgress: 0, scanStatus: SCAN_STEPS[0], scanError: null });
      activeScan = (async () => {
        try {
          let result: ScanResult;
          if (Capacitor.isNativePlatform()) {
            result = await runCapacitorScan(getConnectedObdDriver(), getConnectedVehicleVin() ?? vin, (scanStatus, scanProgress) => {
              if (generation === scanGeneration) set({ scanStatus, scanProgress });
            });
          } else {
            // SIMULATED browser scan retained for development.
            for (let step = 0; step < SCAN_STEPS.length; step++) {
              await new Promise(resolve => setTimeout(resolve, 1000));
              if (generation !== scanGeneration) return;
              set({ scanStatus: SCAN_STEPS[step], scanProgress: (step + 1) / SCAN_STEPS.length });
            }
            result = ScanEngine.generateScan(vin);
          }
          if (generation !== scanGeneration) return;
          await scanRepository.save(vehicleId, result);
          if (generation !== scanGeneration) return;
          set({ currentScan: result, currentVehicleId: vehicleId, isScanning: false, scanProgress: 1, scanStatus: 'Scan Complete!' });
        } catch (error) {
          if (generation === scanGeneration) set({ isScanning: false, scanError: error instanceof Error ? error.message : 'Scan failed. Reconnect the adapter and try again.', scanStatus: 'Scan could not be completed' });
        }
      })().finally(() => { activeScan = null; activeVehicleId = null; });
    }
    await activeScan;
    const state = get();
    if (state.currentScan && state.currentVehicleId === vehicleId) onComplete?.(state.currentScan);
  },

  resetScan: () => {
    scanGeneration++;
    set({ currentScan: null, currentVehicleId: null, isScanning: false, scanProgress: 0, scanStatus: 'Preparing...', scanError: null });
  },
}));
