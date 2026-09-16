export type FaultSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface FaultCode {
  code: string;
  title: string;
  description: string;
  severity: FaultSeverity;
}

export interface ScanResult {
  vin: string;
  overallHealthScore: number;
  engineHealth: number;
  batteryHealth: number;
  ecuHealth: number;
  fuelSystemHealth: number;
  transmissionHealth: number;
  rpm: number;
  speed: number;
  batteryVoltage: number;
  coolantTemp: number;
  throttlePosition: number;
  engineLoad: number;
  fuelPressure: number;
  intakeAirTemp: number;
  faultCodes: FaultCode[];
  pendingFaultCodes: FaultCode[];
  permanentFaultCodes: FaultCode[];
  freezeFrameCode?: FaultCode;
  freezeFrame: FreezeFrameReading[];
  readiness: ReadinessStatus;
  supportedPids: string[];
  calibrationId?: string;
  scanDate: string;
}

export interface ReadinessStatus {
  milOn: boolean;
  storedDtcCount: number;
  rawMonitorBytes: string;
  monitors: ReadinessMonitor[];
}

export interface ReadinessMonitor {
  name: string;
  supported: boolean;
  complete: boolean;
}

export interface FreezeFrameReading {
  pid: string;
  name: string;
  unit: string;
  value: number | null;
  supported: boolean;
}

export interface CustomPidDefinition {
  id: string;
  name: string;
  pid: string;
  command: string;
  responseHeader: number[];
  unit: string;
  formula: string;
}
