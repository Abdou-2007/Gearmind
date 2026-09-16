import { parseDtcCodes } from './pidParsers';
import { payloadsAfterHeader } from './elmPayloads';

import type { ReadinessMonitor, ReadinessStatus } from '@/types/scan';

/** Standard OBD-II service parsing independent of a particular vehicle make. */
export function parseSupportedPids(response: string, requestedPid: number): string[] {
  const bytes = bytesAfterHeader(response, [0x41, requestedPid]);
  if (bytes.length < 4) return [];
  const supported: string[] = [];
  for (let byteIndex = 0; byteIndex < 4; byteIndex += 1) {
    for (let bit = 7; bit >= 0; bit -= 1) {
      if ((bytes[byteIndex] & (1 << bit)) !== 0) {
        const pid = requestedPid + byteIndex * 8 + (8 - bit);
        supported.push(pid.toString(16).padStart(2, '0').toUpperCase());
      }
    }
  }
  return supported;
}

export function parseReadinessStatus(response: string): ReadinessStatus | null {
  const bytes = bytesAfterHeader(response, [0x41, 0x01]);
  if (bytes.length < 4) return null;
  const monitors: ReadinessMonitor[] = [
    ['Misfire', 0x10], ['Fuel system', 0x20], ['Components', 0x40],
    ['Catalyst', 0x01], ['Heated catalyst', 0x02], ['Evaporative system', 0x04],
    ['Secondary air', 0x08], ['A/C refrigerant', 0x10], ['Oxygen sensor', 0x20], ['Oxygen sensor heater', 0x40],
  ].map(([name, bit], index) => {
    const byte = index < 3 ? bytes[1] : bytes[2];
    return { name: name as string, supported: (byte & (bit as number)) !== 0, complete: index < 3 ? (bytes[1] & (bit as number)) === 0 : (bytes[2] & (bit as number)) === 0 };
  });
  return {
    milOn: (bytes[0] & 0x80) !== 0,
    storedDtcCount: bytes[0] & 0x7f,
    rawMonitorBytes: bytes.slice(1, 4).map((value) => value.toString(16).padStart(2, '0').toUpperCase()).join(' '),
    monitors,
  };
}

export function parseModeDtcCodes(response: string, responseMode: number, isCan = false): string[] {
  return [...new Set(payloadsAfterHeader(response, [responseMode]).flatMap(bytes => {
    if (!isCan) return parseDtcCodes(bytes);
    const count = bytes[0];
    if (count === undefined || bytes.length < 1 + count * 2) throw new Error('Incomplete CAN trouble-code response. Run the scan again.');
    return parseDtcCodes(bytes.slice(1, 1 + count * 2));
  }))];
}

export function parseFreezeFrameCode(response: string): string | null {
  const bytes = bytesAfterHeader(response, [0x42, 0x02, 0x00]);
  if (bytes.length < 2 || (bytes[0] === 0 && bytes[1] === 0)) return null;
  return parseDtcCodes(bytes.slice(0, 2))[0] ?? null;
}

export function parseAsciiVehicleInfo(response: string, responsePid: number): string | null {
  const bytes = bytesAfterHeader(response, [0x49, responsePid]);
  const value = bytes
    .filter((byte) => byte >= 0x20 && byte <= 0x7e)
    .map((byte) => String.fromCharCode(byte))
    .join('')
    .trim();
  return value || null;
}

export function bytesAfterHeader(response: string, header: number[]): number[] {
  return payloadsAfterHeader(response, header)[0] ?? [];
}
