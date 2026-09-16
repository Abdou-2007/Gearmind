import { describe, expect, it } from 'vitest';
import { calculateTripStatistics, measureAcceleration } from './tripStats';
import type { LiveDataSample } from './liveData';

const sample = (time: string, speed: number): LiveDataSample => ({ recordedAt: time, speed, rpm: 800, coolantTemp: 80, throttlePosition: 10, engineLoad: 20, intakeAirTemp: 20 });

describe('trip statistics', () => {
  it('calculates distance and maximum speed from timestamped samples', () => {
    const result = calculateTripStatistics([sample('2026-01-01T00:00:00Z', 0), sample('2026-01-01T00:01:00Z', 60)]);
    expect(result.distanceKm).toBeCloseTo(0.5);
    expect(result.maximumSpeedKmh).toBe(60);
  });
  it('measures a target-speed run or returns null when incomplete', () => {
    expect(measureAcceleration([sample('2026-01-01T00:00:00Z', 0), sample('2026-01-01T00:00:08Z', 100)], 100)).toBe(8);
    expect(measureAcceleration([sample('2026-01-01T00:00:00Z', 20)], 100)).toBeNull();
  });
});
