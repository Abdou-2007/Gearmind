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
  readiness: ReadinessStatus;
  supportedPids: string[];
  calibrationId?: string;
  scanDate: string;
}

export interface ReadinessStatus {
  milOn: boolean;
  storedDtcCount: number;
  rawMonitorBytes: string;
}
