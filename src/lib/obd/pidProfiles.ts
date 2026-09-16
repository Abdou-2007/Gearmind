import type { DiagnosticTransport } from './diagnosticTransport';
import { payloadsAfterHeader } from './elmPayloads';
import { parseCoolantTemp, parseEngineLoad, parseIntakeAirTemp, parseRpm, parseSpeed, parseThrottlePosition } from './pidParsers';

export interface PidDefinition {
  pid: string;
  name: string;
  unit: string;
  command: string;
  responseHeader: number[];
  parse: (bytes: number[]) => number;
}

export const STANDARD_PID_PROFILE: PidDefinition[] = [
  { pid: '04', name: 'Engine load', unit: '%', command: '0104', responseHeader: [0x41, 0x04], parse: parseEngineLoad },
  { pid: '05', name: 'Coolant temperature', unit: '°C', command: '0105', responseHeader: [0x41, 0x05], parse: parseCoolantTemp },
  { pid: '0B', name: 'Intake manifold pressure', unit: 'kPa', command: '010B', responseHeader: [0x41, 0x0B], parse: (bytes) => bytes[0] ?? 0 },
  { pid: '0C', name: 'Engine speed', unit: 'rpm', command: '010C', responseHeader: [0x41, 0x0C], parse: parseRpm },
  { pid: '0D', name: 'Vehicle speed', unit: 'km/h', command: '010D', responseHeader: [0x41, 0x0D], parse: parseSpeed },
  { pid: '0F', name: 'Intake air temperature', unit: '°C', command: '010F', responseHeader: [0x41, 0x0F], parse: parseIntakeAirTemp },
  { pid: '11', name: 'Throttle position', unit: '%', command: '0111', responseHeader: [0x41, 0x11], parse: parseThrottlePosition },
];

export interface SensorReading {
  pid: string;
  name: string;
  unit: string;
  value: number | null;
  supported: boolean;
  recordedAt: string;
}

export async function readPidProfile(driver: Pick<DiagnosticTransport, 'sendCommand'>, profile = STANDARD_PID_PROFILE): Promise<SensorReading[]> {
  return Promise.all(profile.map(async (definition) => {
    try {
      const response = await driver.sendCommand(definition.command);
      const payloads = payloadsAfterHeader(response, definition.responseHeader);
      const bytes = payloads.flat();
      return { pid: definition.pid, name: definition.name, unit: definition.unit, value: bytes.length ? definition.parse(bytes) : null, supported: bytes.length > 0, recordedAt: new Date().toISOString() };
    } catch {
      return { pid: definition.pid, name: definition.name, unit: definition.unit, value: null, supported: false, recordedAt: new Date().toISOString() };
    }
  }));
}
