import { describe, it, expect } from 'vitest';
import {
  hexResponseToBytes,
  parseRpm,
  parseSpeed,
  parseCoolantTemp,
  parseIntakeAirTemp,
  parseThrottlePosition,
  parseEngineLoad,
  parseFuelPressure,
  parseBatteryVoltageFromAtrv,
  decodeDtcCode,
  parseDtcCodes,
} from './pidParsers';

// NOTE: this file uses vitest. If the repo does not have vitest set up
// yet, that itself satisfies part of docs/CLAUDE.md's "basic tests for
// lib/obd/lib/ai/lib/db" requirement -- installing it is a one-time,
// low-risk setup step (npm install -D vitest), separate from any
// hardware work.

describe('hexResponseToBytes', () => {
  it('parses a space-separated hex string into byte values', () => {
    expect(hexResponseToBytes('41 0C 1A F8')).toEqual([0x41, 0x0c, 0x1a, 0xf8]);
  });

  it('handles extra whitespace', () => {
    expect(hexResponseToBytes('  41   0C  ')).toEqual([0x41, 0x0c]);
  });
});

describe('parseRpm', () => {
  it('parses a known example response (1AF8 -> 1726 RPM)', () => {
    // ((0x1A * 256) + 0xF8) / 4 = (26*256 + 248) / 4 = 6904/4 = 1726
    expect(parseRpm([0x1a, 0xf8])).toBe(1726);
  });

  it('parses idle-range RPM (0300 -> 192 RPM)', () => {
    expect(parseRpm([0x03, 0x00])).toBe(192);
  });

  it('parses zero RPM', () => {
    expect(parseRpm([0x00, 0x00])).toBe(0);
  });
});

describe('parseSpeed', () => {
  it('parses speed directly as the byte value', () => {
    expect(parseSpeed([0x3c])).toBe(60); // 0x3C = 60 km/h
  });

  it('parses zero speed', () => {
    expect(parseSpeed([0x00])).toBe(0);
  });
});

describe('parseCoolantTemp', () => {
  it('applies the -40 offset (0x7B -> 83 C)', () => {
    expect(parseCoolantTemp([0x7b])).toBe(83);
  });

  it('handles below-zero results correctly', () => {
    expect(parseCoolantTemp([0x00])).toBe(-40);
  });
});

describe('parseIntakeAirTemp', () => {
  it('applies the -40 offset the same way as coolant temp', () => {
    expect(parseIntakeAirTemp([0x32])).toBe(10);
  });
});

describe('parseThrottlePosition', () => {
  it('converts a byte to a percentage (0xFF -> 100%)', () => {
    expect(parseThrottlePosition([0xff])).toBe(100);
  });

  it('converts zero to 0%', () => {
    expect(parseThrottlePosition([0x00])).toBe(0);
  });

  it('converts a mid-range value', () => {
    expect(parseThrottlePosition([0x80])).toBe(50);
  });
});

describe('parseEngineLoad', () => {
  it('uses the same formula as throttle position', () => {
    expect(parseEngineLoad([0xff])).toBe(100);
    expect(parseEngineLoad([0x00])).toBe(0);
  });
});

describe('parseFuelPressure', () => {
  it('multiplies the byte by 3 to get kPa', () => {
    expect(parseFuelPressure([0x64])).toBe(300); // 100 * 3
  });
});

describe('parseBatteryVoltageFromAtrv', () => {
  it('parses a typical ATRV response', () => {
    expect(parseBatteryVoltageFromAtrv('12.6V')).toBe(12.6);
  });

  it('parses a response with surrounding whitespace/newline', () => {
    expect(parseBatteryVoltageFromAtrv(' 13.1V\r\n')).toBe(13.1);
  });

  it('throws on an unparseable response instead of guessing', () => {
    expect(() => parseBatteryVoltageFromAtrv('ERROR')).toThrow();
  });
});

describe('decodeDtcCode', () => {
  it('decodes a known P-code (P0171: System Too Lean)', () => {
    // P0171 -> system=P(00), digit1=0, digit2=1, digit3=7, digit4=1
    // byte1: system bits 00, digit1 bits 00, digit2 nibble 0001 -> 0b00000001 = 0x01
    // byte2: digit3 nibble 0111, digit4 nibble 0001 -> 0b01110001 = 0x71
    expect(decodeDtcCode(0x01, 0x71)).toBe('P0171');
  });

  it('decodes a known P-code (P0300: Random Misfire)', () => {
    // P0300 -> digit1=0, digit2=3, digit3=0, digit4=0
    // byte1: 0000 0011 = 0x03, byte2: 0000 0000 = 0x00
    expect(decodeDtcCode(0x03, 0x00)).toBe('P0300');
  });

  it('decodes a C-code (chassis system)', () => {
    // system bits 01 = C, rest zero -> byte1 = 0b01000000 = 0x40
    expect(decodeDtcCode(0x40, 0x00)).toBe('C0000');
  });
});

describe('parseDtcCodes', () => {
  it('decodes multiple codes from a byte stream', () => {
    // P0171 (01 71) followed by P0300 (03 00)
    expect(parseDtcCodes([0x01, 0x71, 0x03, 0x00])).toEqual(['P0171', 'P0300']);
  });

  it('skips 00 00 padding pairs', () => {
    expect(parseDtcCodes([0x01, 0x71, 0x00, 0x00])).toEqual(['P0171']);
  });

  it('returns an empty array when there are no codes', () => {
    expect(parseDtcCodes([0x00, 0x00])).toEqual([]);
  });
});