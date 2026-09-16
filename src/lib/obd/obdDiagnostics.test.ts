import { describe, expect, it } from 'vitest';

import { parseFreezeFrameCode, parseModeDtcCodes, parseReadinessStatus, parseSupportedPids } from './obdDiagnostics';

describe('parseSupportedPids', () => {
  it('maps support-bit positions to standard PID numbers', () => {
    // PID 01 and PID 20 are supported.
    expect(parseSupportedPids('41 00 80 00 00 01', 0x00)).toEqual(['01', '20']);
  });
});

describe('parseReadinessStatus', () => {
  it('extracts MIL state and stored DTC count', () => {
    expect(parseReadinessStatus('41 01 83 07 E0 00')).toEqual(expect.objectContaining({
      milOn: true,
      storedDtcCount: 3,
      rawMonitorBytes: '07 E0 00',
    }));
  });
});

describe('standard DTC services', () => {
  it('reads pending DTCs using the Mode 07 response header', () => {
    expect(parseModeDtcCodes('47 01 71 03 00', 0x47)).toEqual(['P0171', 'P0300']);
  });

  it('extracts the DTC that created the freeze frame', () => {
    expect(parseFreezeFrameCode('42 02 00 04 20')).toBe('P0420');
  });
});
