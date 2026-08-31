import { create } from 'zustand';
import { Capacitor } from '@capacitor/core';
import { ScanResult } from '@/types/scan';
import { ScanEngine } from '@/lib/obd/scanEngine';
import { runCapacitorScan } from '@/lib/obd/capacitorScanEngine';
import { getConnectedObdDriver } from '@/lib/obd/obdSession';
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
  isScanning: boolean;
  scanProgress: number; // 0 to 1
  scanStatus: string;
  scanError: string | null;
  startScan: (vehicleId: string, vin: string, onComplete?: (result: ScanResult) => void) => Promise<void>;
  resetScan: () => void;
}

let activeInterval: number | null = null;

export const useScanStore = create<ScanState>((set) => ({
  currentScan: null,
  isScanning: false,
  scanProgress: 0,
  scanStatus: 'Preparing...',
  scanError: null,

  startScan: async (vehicleId: string, vin: string, onComplete?: (result: ScanResult) => void) => {
    if (activeInterval !== null) {
      clearInterval(activeInterval);
      activeInterval = null;
    }

    set({
      isScanning: true,
      scanProgress: 0,
      scanStatus: SCAN_STEPS[0],
      scanError: null,
    });

    if (Capacitor.isNativePlatform()) {
      try {
        const scanResult = await runCapacitorScan(getConnectedObdDriver(), vin, (scanStatus, scanProgress) => set({ scanStatus, scanProgress }));
        await scanRepository.save(vehicleId, scanResult);
        set({ currentScan: scanResult, isScanning: false, scanProgress: 1, scanStatus: 'Scan Complete!' });
        onComplete?.(scanResult);
      } catch (error) {
        set({
          isScanning: false,
          scanError: toHumanReadableScanError(error),
          scanStatus: 'Scan could not be completed',
        });
      }
      return;
    }

    let currentStep = 0;

    activeInterval = window.setInterval(() => {
      currentStep++;
      if (currentStep < SCAN_STEPS.length) {
        set({
          scanStatus: SCAN_STEPS[currentStep],
          scanProgress: (currentStep + 1) / SCAN_STEPS.length,
        });
      } else {
        if (activeInterval !== null) {
          clearInterval(activeInterval);
          activeInterval = null;
        }

        const scanResult = ScanEngine.generateScan(vin);
        void scanRepository.save(vehicleId, scanResult);
        set({
          currentScan: scanResult,
          isScanning: false,
          scanProgress: 1,
          scanStatus: 'Scan Complete!',
        });

        if (onComplete) {
          onComplete(scanResult);
        }
      }
    }, 1000);
  },

  resetScan: () => {
    if (activeInterval !== null) {
      clearInterval(activeInterval);
      activeInterval = null;
    }
    set({
      currentScan: null,
      isScanning: false,
      scanProgress: 0,
      scanStatus: 'Preparing...',
      scanError: null,
    });
  },
}));

function toHumanReadableScanError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (/cancel/i.test(message)) return 'Adapter selection was cancelled.';
  if (/bluetooth/i.test(message)) return 'Bluetooth is unavailable. Turn it on and allow Nearby devices permission.';
  return 'Couldn’t connect to the adapter. Make sure your Vgate is plugged in, the ignition is on, and it is nearby.';
}
