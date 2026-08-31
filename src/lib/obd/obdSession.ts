import { CapacitorObdBleDriver } from './capacitorBleDriver';

let activeDriver: CapacitorObdBleDriver | null = null;
let adapterName: string | null = null;
let vehicleVin: string | null = null;

/** One app-wide BLE connection. The adapter is selected before a vehicle scan. */
export async function connectObdAdapter(): Promise<string> {
  await disconnectObdAdapter();
  const driver = new CapacitorObdBleDriver();
  adapterName = await driver.connect();
  activeDriver = driver;
  return adapterName;
}

export function getConnectedObdDriver(): CapacitorObdBleDriver {
  if (!activeDriver) {
    throw new Error('No OBD-II adapter is connected. Connect your Vgate adapter before selecting a vehicle.');
  }
  return activeDriver;
}

export function getConnectedAdapterName(): string | null {
  return adapterName;
}

export async function readConnectedVehicleVin(): Promise<string> {
  const response = await getConnectedObdDriver().sendCommand('0902');
  const vin = decodeVinResponse(response);
  if (!vin) {
    throw new Error('This vehicle did not return a valid VIN through OBD-II. Some older vehicles do not support VIN PID 09 02.');
  }
  vehicleVin = vin;
  return vin;
}

export function getConnectedVehicleVin(): string | null {
  return vehicleVin;
}

export async function disconnectObdAdapter(): Promise<void> {
  const driver = activeDriver;
  activeDriver = null;
  adapterName = null;
  vehicleVin = null;
  await driver?.disconnect();
}

function decodeVinResponse(response: string): string | null {
  const bytes = response
    .split(/\r?\n/)
    .flatMap((line) => line.trim().split(/\s+/))
    .map((value) => Number.parseInt(value, 16))
    .filter((value) => Number.isInteger(value));
  const modeIndex = bytes.findIndex((value, index) => value === 0x49 && bytes[index + 1] === 0x02);
  if (modeIndex < 0) return null;
  const text = bytes
    .slice(modeIndex + 2)
    .filter((value) => value >= 0x30 && value <= 0x5a)
    .map((value) => String.fromCharCode(value))
    .join('');
  const match = text.match(/[A-HJ-NPR-Z0-9]{17}/);
  return match?.[0] ?? null;
}
