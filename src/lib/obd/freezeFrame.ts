import type { DiagnosticTransport } from './diagnosticTransport';
import { payloadsAfterHeader } from './elmPayloads';
import { parseCoolantTemp, parseEngineLoad, parseIntakeAirTemp, parseRpm, parseSpeed, parseThrottlePosition } from './pidParsers';
import type { FreezeFrameReading } from '@/types/scan';

interface FreezeFrameDefinition { pid: string; name: string; unit: string; parse: (bytes: number[]) => number; }

const DEFINITIONS: FreezeFrameDefinition[] = [
  { pid: '04', name: 'Engine load', unit: '%', parse: parseEngineLoad },
  { pid: '05', name: 'Coolant temperature', unit: '°C', parse: parseCoolantTemp },
  { pid: '0C', name: 'Engine speed', unit: 'rpm', parse: parseRpm },
  { pid: '0D', name: 'Vehicle speed', unit: 'km/h', parse: parseSpeed },
  { pid: '0F', name: 'Intake air temperature', unit: '°C', parse: parseIntakeAirTemp },
  { pid: '11', name: 'Throttle position', unit: '%', parse: parseThrottlePosition },
];

/** Reads common Mode 02 values without treating unsupported PIDs as failures. */
export async function readFreezeFrame(driver: Pick<DiagnosticTransport, 'sendCommand'>): Promise<FreezeFrameReading[]> {
  return Promise.all(DEFINITIONS.map(async (definition) => {
    try {
      const response = await driver.sendCommand(`02${definition.pid}`);
      const bytes = payloadsAfterHeader(response, [0x42, Number.parseInt(definition.pid, 16)]).flat();
      return { ...definition, value: bytes.length ? definition.parse(bytes) : null, supported: bytes.length > 0 };
    } catch {
      return { ...definition, value: null, supported: false };
    }
  }).map(async (reading) => { const item = await reading; const { parse: _parse, ...publicReading } = item as FreezeFrameReading & { parse?: unknown }; return publicReading; }));
}
