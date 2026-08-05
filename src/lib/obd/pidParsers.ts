import { FaultCode, FaultSeverity } from '@/types/scan';

/**
 * Parsers for standard OBD-II Mode 01 PID responses and Mode 03 DTC
 * responses. These are pure functions with no BLE/hardware dependency,
 * so they can (and must, per docs/CLAUDE.md's testing rule) be unit
 * tested independently of the real adapter.
 *
 * Input convention: each parser takes the raw data bytes AFTER the
 * mode+PID echo has been stripped. E.g. for a response line
 * "41 0C 1A F8", the mode byte (41) and PID byte (0C) are stripped by
 * the caller (bleDriver.ts) before calling parseRpm([0x1A, 0xF8]).
 */

export function hexResponseToBytes(hexLine: string): number[] {
  return hexLine
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((h) => parseInt(h, 16));
}

/** PID 0C: RPM = ((A * 256) + B) / 4 */
export function parseRpm(bytes: number[]): number {
  const [a, b] = bytes;
  return Math.round(((a * 256) + b) / 4);
}

/** PID 0D: Speed (km/h) = A */
export function parseSpeed(bytes: number[]): number {
  const [a] = bytes;
  return a;
}

/** PID 05: Coolant temp (C) = A - 40 */
export function parseCoolantTemp(bytes: number[]): number {
  const [a] = bytes;
  return a - 40;
}

/** PID 0F: Intake air temp (C) = A - 40 */
export function parseIntakeAirTemp(bytes: number[]): number {
  const [a] = bytes;
  return a - 40;
}

/** PID 11: Throttle position (%) = A * 100 / 255 */
export function parseThrottlePosition(bytes: number[]): number {
  const [a] = bytes;
  return Math.round((a * 100) / 255);
}

/** PID 04: Calculated engine load (%) = A * 100 / 255 */
export function parseEngineLoad(bytes: number[]): number {
  const [a] = bytes;
  return Math.round((a * 100) / 255);
}

/** PID 0A: Fuel pressure (kPa) = A * 3 */
export function parseFuelPressure(bytes: number[]): number {
  const [a] = bytes;
  return a * 3;
}

/**
 * Battery voltage does not come from a Mode 01 PID on most ELM327
 * adapters -- it comes from the AT command "ATRV", which returns a
 * plain string like "12.6V" rather than hex bytes.
 */
export function parseBatteryVoltageFromAtrv(raw: string): number {
  const match = raw.match(/([\d.]+)\s*V/i);
  if (!match) {
    throw new Error(`Could not parse ATRV response: "${raw}"`);
  }
  return parseFloat(match[1]);
}

/**
 * Decodes one DTC from its 2 raw bytes into a code string like "P0171".
 * This is a pure bit-decode per the OBD-II spec, not a lookup.
 *
 *   byte1 bits 7-6: system (00=P, 01=C, 10=B, 11=U)
 *   byte1 bits 5-4: first digit (0-3)
 *   byte1 bits 3-0: second digit (0-F, shown as hex)
 *   byte2 bits 7-4: third digit (0-F, shown as hex)
 *   byte2 bits 3-0: fourth digit (0-F, shown as hex)
 */
export function decodeDtcCode(byte1: number, byte2: number): string {
  const systemChars = ['P', 'C', 'B', 'U'];
  const system = systemChars[(byte1 & 0xc0) >> 6];
  const digit1 = (byte1 & 0x30) >> 4;
  const digit2 = (byte1 & 0x0f).toString(16).toUpperCase();
  const digit3 = ((byte2 & 0xf0) >> 4).toString(16).toUpperCase();
  const digit4 = (byte2 & 0x0f).toString(16).toUpperCase();
  return `${system}${digit1}${digit2}${digit3}${digit4}`;
}

/**
 * Parses a Mode 03 response (raw DTC bytes, mode+count byte already
 * stripped by the caller) into DTC code strings, 2 bytes per code.
 * "0000" pairs are padding and are skipped.
 *
 * NOTE: this only decodes the CODE (e.g. "P0171"). It deliberately
 * does NOT fabricate title/description/severity -- those require a
 * real DTC lookup database (thousands of codes), which is separate,
 * not-yet-built scope. Until that lookup exists, callers should treat
 * title/description as "needs lookup", not invent plausible-sounding
 * text -- fabricating that content would violate ARCHITECTURE.md
 * section 8's rule against hardcoded/stubbed diagnostic content.
 */
export function parseDtcCodes(bytes: number[]): string[] {
  const codes: string[] = [];
  for (let i = 0; i < bytes.length - 1; i += 2) {
    const b1 = bytes[i];
    const b2 = bytes[i + 1];
    if (b1 === 0 && b2 === 0) continue; // padding
    codes.push(decodeDtcCode(b1, b2));
  }
  return codes;
}

/**
 * Builds a partial FaultCode from a decoded DTC code string, pending
 * the real lookup database. Marked clearly as unresolved so the UI
 * layer can decide how to present it (e.g. "P0171 - details pending")
 * rather than showing fabricated text as if it were real.
 */
export function buildPendingFaultCode(code: string): FaultCode {
  const severity: FaultSeverity = 'medium'; // neutral default, not a real assessment
  return {
    code,
    title: 'Unknown fault (lookup not yet implemented)',
    description:
      'This code was read directly from the vehicle ECU. A description lookup database has not been built yet -- see docs/CLAUDE.md.',
    severity,
  };
}