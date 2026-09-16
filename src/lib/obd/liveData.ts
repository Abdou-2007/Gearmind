import {
  parseCoolantTemp,
  parseEngineLoad,
  parseIntakeAirTemp,
  parseRpm,
  parseSpeed,
  parseThrottlePosition,
} from './pidParsers';
import { bytesAfterHeader } from './obdDiagnostics';
import type { CapacitorObdBleDriver } from './capacitorBleDriver';

export interface LiveDataSample {
  recordedAt: string;
  rpm: number;
  speed: number;
  coolantTemp: number;
  throttlePosition: number;
  engineLoad: number;
  intakeAirTemp: number;
}

/** Reads common live PIDs in a single serialized ELM327 polling cycle. */
export async function readLiveDataSample(driver: Pick<CapacitorObdBleDriver, 'sendCommand'>): Promise<LiveDataSample> {
  const [rpm, speed, coolantTemp, throttlePosition, engineLoad, intakeAirTemp] = await Promise.all([
    readPid(driver, '0C', parseRpm),
    readPid(driver, '0D', parseSpeed),
    readPid(driver, '05', parseCoolantTemp),
    readPid(driver, '11', parseThrottlePosition),
    readPid(driver, '04', parseEngineLoad),
    readPid(driver, '0F', parseIntakeAirTemp),
  ]);
  return { recordedAt: new Date().toISOString(), rpm, speed, coolantTemp, throttlePosition, engineLoad, intakeAirTemp };
}

async function readPid(driver: Pick<CapacitorObdBleDriver, 'sendCommand'>, pid: string, parser: (bytes: number[]) => number): Promise<number> {
  const response = await driver.sendCommand(`01${pid}`);
  const bytes = bytesAfterHeader(response, [0x41, Number.parseInt(pid, 16)]);
  return bytes.length > 0 ? parser(bytes) : 0;
}
