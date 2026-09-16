import { describe, expect, it } from 'vitest';
import { readLiveDataSample } from './liveData';

describe('live data response handling', () => {
  it('aggregates matching payloads from multiple ECU lines', async () => {
    const driver = { sendCommand: async (command: string) => {
      const responses: Record<string, string> = {
        '010C': '41 0C 0C 80\n41 0C 0C 80', '010D': '41 0D 00', '0105': '41 05 5A',
        '0111': '41 11 10', '0104': '41 04 20', '010F': '41 0F 32',
      };
      return responses[command] ?? '';
    } };
    const sample = await readLiveDataSample(driver);
    expect(sample.rpm).toBe(800);
    expect(sample.coolantTemp).toBe(50);
    expect(sample.engineLoad).toBe(13);
  });
});
