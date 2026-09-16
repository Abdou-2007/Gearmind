import { describe, expect, it } from 'vitest';
import { isSafeReadOnlyCommand, normalizeCommand, validateReadOnlyCommand } from './commandPolicy';

describe('read-only command policy', () => {
  it('normalizes spacing and casing', () => expect(normalizeCommand('  01 0c ')).toBe('010C'));
  it('allows standard read commands', () => {
    expect(isSafeReadOnlyCommand('010C')).toBe(true);
    expect(isSafeReadOnlyCommand('0902')).toBe(true);
    expect(isSafeReadOnlyCommand('ATDPN')).toBe(true);
  });
  it('blocks clearing, coding, reset, and malformed commands', () => {
    for (const command of ['04', 'ATZ', '2701', '2E1234', 'ZZZZ', '']) {
      expect(isSafeReadOnlyCommand(command)).toBe(false);
      expect(() => validateReadOnlyCommand(command)).toThrow();
    }
  });
});
