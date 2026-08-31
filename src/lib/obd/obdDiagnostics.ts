import { hexResponseToBytes, parseDtcCodes } from './pidParsers';

import type { ReadinessStatus } from '@/types/scan';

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
  return {
    milOn: (bytes[0] & 0x80) !== 0,
    storedDtcCount: bytes[0] & 0x7f,
    rawMonitorBytes: bytes.slice(1, 4).map((value) => value.toString(16).padStart(2, '0').toUpperCase()).join(' '),
  };
}

export function parseModeDtcCodes(response: string, responseMode: number): string[] {
  return parseDtcCodes(bytesAfterHeader(response, [responseMode]));
}

export function parseFreezeFrameCode(response: string): string | null {
  const bytes = bytesAfterHeader(response, [0x42, 0x02]);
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
  const normalizedHeader = header.map((value) => value.toString(16).padStart(2, '0').toUpperCase()).join(' ');
  const line = response
    .split(/\r?\n/)
    .map((entry) => entry.trim().replace(/\s+/g, ' '))
    .find((entry) => entry.toUpperCase().startsWith(normalizedHeader));
  if (!line) return [];
  return hexResponseToBytes(line).slice(header.length);
}
