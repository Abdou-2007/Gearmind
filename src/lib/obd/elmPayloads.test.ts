import { describe, expect, it } from 'vitest';
import { decodeVinResponse, elmPayloads } from './elmPayloads';
import { parseModeDtcCodes } from './obdDiagnostics';

describe('ELM payload framing', () => {
  it('decodes the manufacturer multiline legacy VIN example', () => {
    expect(decodeVinResponse('49 02 01 00 00 00 31\n49 02 02 44 34 47 50\n49 02 03 30 30 52 35\n49 02 04 35 42 31 32\n49 02 05 33 34 35 36')).toBe('1D4GP00R55B123456');
  });
  it('assembles a numbered CAN VIN without consuming sequence numbers', () => {
    expect(decodeVinResponse('SEARCHING...\n014\n0: 49 02 01 31 44 34\n1: 47 50 30 30 52 35 35\n2: 42 31 32 33 34 35 36')).toBe('1D4GP00R55B123456');
  });
  it('rejects missing continuation frames and incomplete replies', () => {
    expect(elmPayloads('014\n0: 49 02 01 31 44 34\n2: 47 50 30')).toEqual([]);
    expect(decodeVinResponse('NO DATA')).toBeNull();
  });
  it('strips the CAN count byte and retains codes from each ECU', () => {
    expect(parseModeDtcCodes('43 01 01 33 00 00\n43 01 04 20 00 00', 0x43, true)).toEqual(['P0133', 'P0420']);
    expect(parseModeDtcCodes('43 00 00 00', 0x43, true)).toEqual([]);
  });
  it('keeps legacy code bytes and rejects truncated CAN codes', () => {
    expect(parseModeDtcCodes('43 01 33 00 00\n43 04 20 00 00', 0x43)).toEqual(['P0133', 'P0420']);
    expect(() => parseModeDtcCodes('43 02 01 33', 0x43, true)).toThrow('Incomplete');
  });
});
