import { describe, expect, it, vi } from 'vitest';
import { readStandardDiagnostics } from './elm327Service';

describe('standard diagnostics validity', () => {
  it('does not report a successful scan without ECU data', async () => {
    const driver = { sendCommand: vi.fn(async (command: string) => command === 'ATDPN' ? 'A6' : 'NO DATA') };
    await expect(readStandardDiagnostics(driver)).rejects.toThrow('did not return diagnostic data');
  });
  it('reads CAN DTCs while allowing unsupported optional services', async () => {
    const replies: Record<string, string> = { '0100': '41 00 80 00 00 00', ATDPN: 'A6', '0101': '41 01 81 07 E0 00', '03': '43 01 01 33 00 00' };
    const snapshot = await readStandardDiagnostics({ sendCommand: async command => replies[command] ?? 'NO DATA' });
    expect(snapshot.storedFaultCodes.map(fault => fault.code)).toEqual(['P0133']);
    expect(snapshot.readiness.milOn).toBe(true);
    expect(snapshot.pendingFaultCodes).toEqual([]);
    expect(snapshot.freezeFrame).toHaveLength(6);
  });
  it('fails unknown protocols instead of guessing DTC framing', async () => {
    await expect(readStandardDiagnostics({ sendCommand: async () => '?' })).rejects.toThrow('protocol');
  });
});
