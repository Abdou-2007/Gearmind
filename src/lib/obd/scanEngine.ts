import { FaultCode, ScanResult } from '@/types/scan';

export class ScanEngine {
  private static possibleFaults: FaultCode[] = [
    {
      code: 'P0171',
      title: 'System Too Lean',
      description: 'The engine is receiving too much air or not enough fuel.',
      severity: 'medium',
    },
    {
      code: 'P0300',
      title: 'Random Misfire',
      description: 'Random engine misfire detected.',
      severity: 'high',
    },
    {
      code: 'P0420',
      title: 'Catalyst Efficiency',
      description: 'Catalytic converter efficiency is below threshold.',
      severity: 'medium',
    },
    {
      code: 'P0101',
      title: 'MAF Sensor',
      description: 'Mass Air Flow sensor performance problem.',
      severity: 'low',
    },
  ];

  static generateScan(vin: string): ScanResult {
    const faultCount = Math.floor(Math.random() * 4); // 0-3
    const available = [...this.possibleFaults];
    const faults: FaultCode[] = [];

    for (let i = 0; i < faultCount; i++) {
      const idx = Math.floor(Math.random() * available.length);
      faults.push(available.splice(idx, 1)[0]);
    }

    let overallHealthScore: number;
    if (faults.length === 0) {
      overallHealthScore = 95 + Math.floor(Math.random() * 6); // 95-100
    } else if (faults.length === 1) {
      overallHealthScore = 82 + Math.floor(Math.random() * 11); // 82-92
    } else if (faults.length === 2) {
      overallHealthScore = 65 + Math.floor(Math.random() * 11); // 65-75
    } else {
      overallHealthScore = 40 + Math.floor(Math.random() * 16); // 40-55
    }

    const batteryVoltage = parseFloat((12.2 + Math.random() * 1.2).toFixed(1));

    return {
      vin,
      overallHealthScore,
      engineHealth: 85 + Math.floor(Math.random() * 16),
      batteryHealth: 90 + Math.floor(Math.random() * 11),
      ecuHealth: 95 + Math.floor(Math.random() * 6),
      fuelSystemHealth: 75 + Math.floor(Math.random() * 26),
      transmissionHealth: 70 + Math.floor(Math.random() * 31),
      rpm: 700 + Math.floor(Math.random() * 250),
      speed: 0,
      batteryVoltage,
      coolantTemp: 80 + Math.floor(Math.random() * 20),
      throttlePosition: 5 + Math.floor(Math.random() * 35),
      engineLoad: 10 + Math.floor(Math.random() * 70),
      fuelPressure: 280 + Math.floor(Math.random() * 120),
      intakeAirTemp: 20 + Math.floor(Math.random() * 20),
      faultCodes: faults,
      pendingFaultCodes: [],
      permanentFaultCodes: [],
      readiness: {
        milOn: faults.length > 0,
        storedDtcCount: faults.length,
        rawMonitorBytes: '',
        monitors: [],
      },
      freezeFrame: [],
      supportedPids: [],
      scanDate: new Date().toISOString(),
    };
  }
}
