import type { FaultCode, ReadinessStatus } from '@/types/scan';

import { lookupFaultCode } from './dtcCatalog';
import { parseAsciiVehicleInfo, parseFreezeFrameCode, parseModeDtcCodes, parseReadinessStatus, parseSupportedPids } from './obdDiagnostics';
import type { CapacitorObdBleDriver } from './capacitorBleDriver';

export interface StandardDiagnosticSnapshot {
  supportedPids: string[];
  readiness: ReadinessStatus;
  storedFaultCodes: FaultCode[];
  pendingFaultCodes: FaultCode[];
  permanentFaultCodes: FaultCode[];
  freezeFrameCode?: FaultCode;
  calibrationId?: string;
}

const EMPTY_READINESS: ReadinessStatus = { milOn: false, storedDtcCount: 0, rawMonitorBytes: '' };

/** Reads all generic diagnostic services that an ELM327 adapter can safely request. */
export async function readStandardDiagnostics(driver: CapacitorObdBleDriver): Promise<StandardDiagnosticSnapshot> {
  const supportedPids = await readSupportedPids(driver);
  const [readinessResponse, storedResponse, pendingResponse, permanentResponse, freezeFrameResponse, calibrationResponse] = await Promise.all([
    driver.sendCommand('0101'),
    driver.sendCommand('03'),
    driver.sendCommand('07'),
    driver.sendCommand('0A'),
    driver.sendCommand('0202'),
    driver.sendCommand('0904'),
  ]);
  const freezeFrameCode = parseFreezeFrameCode(freezeFrameResponse);
  return {
    supportedPids,
    readiness: parseReadinessStatus(readinessResponse) ?? EMPTY_READINESS,
    storedFaultCodes: parseModeDtcCodes(storedResponse, 0x43).map(lookupFaultCode),
    pendingFaultCodes: parseModeDtcCodes(pendingResponse, 0x47).map(lookupFaultCode),
    permanentFaultCodes: parseModeDtcCodes(permanentResponse, 0x4a).map(lookupFaultCode),
    freezeFrameCode: freezeFrameCode ? lookupFaultCode(freezeFrameCode) : undefined,
    calibrationId: parseAsciiVehicleInfo(calibrationResponse, 0x04) ?? undefined,
  };
}

/** Clears generic emissions DTCs only. It never writes module coding/configuration. */
export async function clearGenericTroubleCodes(driver: CapacitorObdBleDriver): Promise<void> {
  const response = await driver.sendCommand('04');
  if (!/\b44\b|OK/i.test(response)) {
    throw new Error('The ECU did not confirm clearing trouble codes.');
  }
}

async function readSupportedPids(driver: CapacitorObdBleDriver): Promise<string[]> {
  const ranges = [0x00, 0x20, 0x40, 0x60, 0x80, 0xa0, 0xc0];
  const discovered = new Set<string>();
  for (const range of ranges) {
    const response = await driver.sendCommand(`01${range.toString(16).padStart(2, '0')}`);
    const pids = parseSupportedPids(response, range);
    pids.forEach((pid) => discovered.add(pid));
    const nextRangePid = (range + 0x20).toString(16).padStart(2, '0').toUpperCase();
    if (!pids.includes(nextRangePid)) break;
  }
  return [...discovered];
}
