import type { FaultCode, ReadinessStatus } from '@/types/scan';

import { lookupFaultCode } from './dtcCatalog';
import { parseAsciiVehicleInfo, parseFreezeFrameCode, parseModeDtcCodes, parseReadinessStatus, parseSupportedPids } from './obdDiagnostics';
import type { CapacitorObdBleDriver } from './capacitorBleDriver';
import { payloadsAfterHeader } from './elmPayloads';
import { readFreezeFrame } from './freezeFrame';
import type { FreezeFrameReading } from '@/types/scan';

export interface StandardDiagnosticSnapshot {
  supportedPids: string[];
  readiness: ReadinessStatus;
  storedFaultCodes: FaultCode[];
  pendingFaultCodes: FaultCode[];
  permanentFaultCodes: FaultCode[];
  freezeFrameCode?: FaultCode;
  freezeFrame: FreezeFrameReading[];
  calibrationId?: string;
}

/** Reads all generic diagnostic services that an ELM327 adapter can safely request. */
export async function readStandardDiagnostics(driver: Pick<CapacitorObdBleDriver, 'sendCommand'>): Promise<StandardDiagnosticSnapshot> {
  const supportedPids = await readSupportedPids(driver);
  const protocol = (await driver.sendCommand('ATDPN')).trim().toUpperCase();
  if (!/^A?[1-9]$/.test(protocol)) throw new Error('Could not identify the vehicle OBD protocol. Check the ignition and reconnect.');
  const isCan = /[6-9]$/.test(protocol);
  const [readinessResponse, storedResponse, pendingResponse, permanentResponse, freezeFrameResponse, calibrationResponse, freezeFrame] = await Promise.all([
    driver.sendCommand('0101'),
    driver.sendCommand('03'),
    driver.sendCommand('07'),
    driver.sendCommand('0A'),
    driver.sendCommand('020200'),
    driver.sendCommand('0904'),
    readFreezeFrame(driver),
  ]);
  const readiness = parseReadinessStatus(readinessResponse);
  if (!readiness || payloadsAfterHeader(storedResponse, [0x43]).length === 0) {
    throw new Error('The ECU did not return diagnostic data. Turn the ignition on and run the scan again.');
  }
  const freezeFrameCode = parseFreezeFrameCode(freezeFrameResponse);
  return {
    supportedPids,
    readiness,
    storedFaultCodes: parseModeDtcCodes(storedResponse, 0x43, isCan).map(lookupFaultCode),
    pendingFaultCodes: parseModeDtcCodes(pendingResponse, 0x47, isCan).map(lookupFaultCode),
    permanentFaultCodes: parseModeDtcCodes(permanentResponse, 0x4a, isCan).map(lookupFaultCode),
    freezeFrameCode: freezeFrameCode ? lookupFaultCode(freezeFrameCode) : undefined,
    calibrationId: parseAsciiVehicleInfo(calibrationResponse, 0x04) ?? undefined,
    freezeFrame,
  };
}

/** Clears generic emissions DTCs only. It never writes module coding/configuration. */
export async function clearGenericTroubleCodes(driver: Pick<CapacitorObdBleDriver, 'sendCommand'>): Promise<void> {
  const response = await driver.sendCommand('04');
  if (!/\b44\b|OK/i.test(response)) {
    throw new Error('The ECU did not confirm clearing trouble codes.');
  }
}

async function readSupportedPids(driver: Pick<CapacitorObdBleDriver, 'sendCommand'>): Promise<string[]> {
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
