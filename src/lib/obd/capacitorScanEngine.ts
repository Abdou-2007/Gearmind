import {
  hexResponseToBytes,
  parseBatteryVoltageFromAtrv,
  parseCoolantTemp,
  parseEngineLoad,
  parseFuelPressure,
  parseIntakeAirTemp,
  parseRpm,
  parseSpeed,
  parseThrottlePosition,
} from '@/lib/obd/pidParsers';
import type { ScanResult } from '@/types/scan';

import { CapacitorObdBleDriver } from './capacitorBleDriver';
import { readStandardDiagnostics } from './elm327Service';

export type NativeScanProgress = (status: string, progress: number) => void;

/** Reads the standard OBD-II data available from a connected ELM327 adapter. */
export async function runCapacitorScan(driver: CapacitorObdBleDriver, vin: string, onProgress: NativeScanProgress): Promise<ScanResult> {
  onProgress('Adapter connected', 0.12);

  onProgress('Checking vehicle capabilities...', 0.2);
  const diagnostics = await readStandardDiagnostics(driver);

  onProgress('Reading live engine data...', 0.52);
  const [rpm, speed, coolantTemp, throttlePosition, engineLoad, fuelPressure, intakeAirTemp, batteryVoltage] = await Promise.all([
      readPid(driver, '0C', parseRpm, 0),
      readPid(driver, '0D', parseSpeed, 0),
      readPid(driver, '05', parseCoolantTemp, 0),
      readPid(driver, '11', parseThrottlePosition, 0),
      readPid(driver, '04', parseEngineLoad, 0),
      readPid(driver, '0A', parseFuelPressure, 0),
      readPid(driver, '0F', parseIntakeAirTemp, 0),
    readVoltage(driver),
  ]);

  onProgress('Finalizing scan...', 0.9);
  const faultCodes = diagnostics.storedFaultCodes;
  const overallHealthScore = calculateHealthScore(faultCodes.length);
  return {
      vin,
      overallHealthScore,
      engineHealth: Math.max(0, overallHealthScore - faultCodes.length * 2),
      batteryHealth: batteryVoltage >= 12.4 ? 95 : batteryVoltage >= 12 ? 75 : 50,
      ecuHealth: faultCodes.length === 0 ? 100 : Math.max(45, 92 - faultCodes.length * 12),
      fuelSystemHealth: overallHealthScore,
      transmissionHealth: overallHealthScore,
      rpm,
      speed,
      batteryVoltage,
      coolantTemp,
      throttlePosition,
      engineLoad,
      fuelPressure,
      intakeAirTemp,
    faultCodes,
    pendingFaultCodes: diagnostics.pendingFaultCodes,
    permanentFaultCodes: diagnostics.permanentFaultCodes,
    freezeFrameCode: diagnostics.freezeFrameCode,
    readiness: diagnostics.readiness,
    supportedPids: diagnostics.supportedPids,
    calibrationId: diagnostics.calibrationId,
    scanDate: new Date().toISOString(),
  };
}

async function readPid(driver: CapacitorObdBleDriver, pid: string, parser: (bytes: number[]) => number, fallback: number): Promise<number> {
  try {
    const bytes = responseBytes(await driver.sendCommand(`01${pid}`), `41 ${pid}`);
    return bytes.length > 0 ? parser(bytes) : fallback;
  } catch {
    // Not every car implements every standard PID; omit unavailable values.
    return fallback;
  }
}

async function readVoltage(driver: CapacitorObdBleDriver): Promise<number> {
  try {
    return parseBatteryVoltageFromAtrv(await driver.sendCommand('ATRV'));
  } catch {
    return 0;
  }
}

function responseBytes(response: string, header: string): number[] {
  const line = response.split(/\r?\n/).find((entry) => entry.replace(/\s+/g, ' ').toUpperCase().startsWith(header));
  if (!line) return [];
  return hexResponseToBytes(line).slice(header.split(' ').length);
}

function calculateHealthScore(faultCount: number): number {
  return faultCount === 0 ? 100 : Math.max(35, 94 - faultCount * 14);
}
