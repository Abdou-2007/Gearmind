import { describe, expect, it } from 'vitest';
import { readPidProfile } from './pidProfiles';

describe('profile-driven sensors', () => {
  it('returns values and explicit unsupported states', async () => {
    const result = await readPidProfile({ sendCommand: async (command) => command === '010C' ? '41 0C 0C 80' : 'NO DATA' });
    expect(result.find((item) => item.pid === '0C')?.value).toBe(800);
    expect(result.find((item) => item.pid === '05')?.value).toBeNull();
    expect(result.find((item) => item.pid === '05')?.supported).toBe(false);
  });
});
