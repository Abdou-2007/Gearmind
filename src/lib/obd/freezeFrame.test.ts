import { describe, expect, it } from 'vitest';
import { readFreezeFrame } from './freezeFrame';

describe('freeze-frame readings', () => {
  it('returns supported values and explicit unsupported values', async () => {
    const result = await readFreezeFrame({ sendCommand: async (command) => command === '020C' ? '42 0C 1A F8' : 'NO DATA' });
    expect(result.find((reading) => reading.pid === '0C')).toMatchObject({ value: 1726, supported: true });
    expect(result.find((reading) => reading.pid === '05')).toMatchObject({ value: null, supported: false });
  });
});
