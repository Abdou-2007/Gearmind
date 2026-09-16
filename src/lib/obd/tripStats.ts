import type { LiveDataSample } from './liveData';

export interface TripStatistics {
  durationSeconds: number;
  distanceKm: number;
  averageSpeedKmh: number;
  maximumSpeedKmh: number;
}

export function calculateTripStatistics(samples: LiveDataSample[]): TripStatistics {
  if (samples.length < 2) return { durationSeconds: 0, distanceKm: 0, averageSpeedKmh: samples[0]?.speed ?? 0, maximumSpeedKmh: samples[0]?.speed ?? 0 };
  let distanceKm = 0;
  for (let index = 1; index < samples.length; index += 1) {
    const seconds = Math.max(0, (Date.parse(samples[index].recordedAt) - Date.parse(samples[index - 1].recordedAt)) / 1000);
    distanceKm += ((samples[index - 1].speed + samples[index].speed) / 2) * (seconds / 3600);
  }
  const durationSeconds = Math.max(0, (Date.parse(samples[samples.length - 1].recordedAt) - Date.parse(samples[0].recordedAt)) / 1000);
  return { durationSeconds, distanceKm, averageSpeedKmh: durationSeconds ? distanceKm / (durationSeconds / 3600) : 0, maximumSpeedKmh: Math.max(...samples.map((sample) => sample.speed)) };
}

export function measureAcceleration(samples: LiveDataSample[], targetKmh: number): number | null {
  if (targetKmh <= 0) return null;
  const start = samples.find((sample) => sample.speed <= 1);
  const finish = start && samples.find((sample) => Date.parse(sample.recordedAt) >= Date.parse(start.recordedAt) && sample.speed >= targetKmh);
  if (!start || !finish) return null;
  return Math.max(0, (Date.parse(finish.recordedAt) - Date.parse(start.recordedAt)) / 1000);
}
