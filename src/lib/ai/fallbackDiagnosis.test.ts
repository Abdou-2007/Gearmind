import { describe, expect, it } from 'vitest';
import { getFallbackDiagnosis } from './fallbackDiagnosis';
import type { ScanResult } from '@/types/scan';

const baseScan = (): ScanResult => ({
  vin: '1D4GP00R55B123456', overallHealthScore: 90, engineHealth: 90, batteryHealth: 90,
  ecuHealth: 90, fuelSystemHealth: 90, transmissionHealth: 90, rpm: 800, speed: 0,
  batteryVoltage: 12.6, coolantTemp: 85, throttlePosition: 5, engineLoad: 20,
  fuelPressure: 50, intakeAirTemp: 25, faultCodes: [], pendingFaultCodes: [],
  permanentFaultCodes: [], freezeFrame: [], readiness: { milOn: false, storedDtcCount: 0, rawMonitorBytes: '00', monitors: [] },
  supportedPids: [], scanDate: new Date().toISOString(),
});

describe('offline diagnosis safety', () => {
  it('does not call a pending-only scan clean', () => {
    const scan = baseScan();
    scan.pendingFaultCodes = [{ code: 'P0300', title: 'Misfire', description: 'misfire', severity: 'high' }];
    expect(getFallbackDiagnosis(scan).meaning).toContain('Misfire');
  });

  it('does not invent an easy repair or cost for an unknown serious fault', () => {
    const scan = baseScan();
    scan.faultCodes = [{ code: 'P9999', title: 'Unknown serious fault', description: 'unknown', severity: 'critical' }];
    const result = getFallbackDiagnosis(scan);
    expect(result.difficulty).toBe('Unknown');
    expect(result.estimatedCost).toBe('Unknown');
  });
});
