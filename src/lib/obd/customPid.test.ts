import { describe, expect, it } from 'vitest';
import { evaluatePidFormula, parseCustomPidResponse } from './customPid';

describe('custom PID formulas', () => {
  it('evaluates restricted arithmetic over response bytes', () => {
    expect(evaluatePidFormula('(A * 256 + B) / 4', [0x1A, 0xF8])).toBe(1726);
  });
  it('rejects executable or malformed formulas', () => {
    expect(() => evaluatePidFormula('A + alert(1)', [1])).toThrow();
    expect(() => evaluatePidFormula('(A + B', [1, 2])).toThrow();
  });
  it('parses a custom response only after its configured header', () => {
    expect(parseCustomPidResponse('62 10 2A', { id: 'x', name: 'x', pid: '10', command: '2210', responseHeader: [0x62, 0x10], unit: '%', formula: 'A' })).toBe(42);
  });
});
