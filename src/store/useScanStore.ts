import { create } from 'zustand';
import { ScanResult } from '@/types/scan';
import { ScanEngine } from '@/lib/obd/scanEngine';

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
  startScan: (vin: string, onComplete?: (result: ScanResult) => void) => void;
  resetScan: () => void;
}

let activeInterval: number | null = null;

export const useScanStore = create<ScanState>((set) => ({
  currentScan: null,
  isScanning: false,
  scanProgress: 0,
  scanStatus: 'Preparing...',

  startScan: (vin: string, onComplete?: (result: ScanResult) => void) => {
    if (activeInterval !== null) {
      clearInterval(activeInterval);
      activeInterval = null;
    }

    set({
      isScanning: true,
      scanProgress: 0,
      scanStatus: SCAN_STEPS[0],
    });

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
    });
  },
}));
