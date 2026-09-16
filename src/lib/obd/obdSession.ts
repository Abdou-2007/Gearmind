import { CapacitorObdBleDriver } from './capacitorBleDriver';
import { decodeVinResponse } from './elmPayloads';

let activeDriver: CapacitorObdBleDriver | null = null;
let adapterName: string | null = null;
let vehicleVin: string | null = null;
let connecting: Promise<string> | null = null;
let sessionGeneration = 0;

/** One app-wide BLE connection. The adapter is selected before a vehicle scan. */
export function connectObdAdapter(): Promise<string> {
  if (connecting) return connecting;
  connecting = (async () => {
    const cleanup = disconnectObdAdapter();
    const request = sessionGeneration;
    await cleanup;
    if (request !== sessionGeneration) throw new Error('Adapter connection was cancelled.');
    const driver = new CapacitorObdBleDriver(() => {
      if (activeDriver === driver) { adapterName = null; vehicleVin = null; }
    });
    activeDriver = driver;
    try {
      const name = await driver.connect();
      if (activeDriver !== driver || !driver.isConnected) {
        await driver.disconnect();
        throw new Error('Adapter connection was cancelled.');
      }
      adapterName = name;
      return name;
    } catch (error) {
      if (activeDriver === driver) { activeDriver = null; adapterName = null; vehicleVin = null; }
      throw error;
    }
  })().finally(() => { connecting = null; });
  return connecting;
}

export function getConnectedObdDriver(): CapacitorObdBleDriver {
  if (!activeDriver?.isConnected) {
    throw new Error('No OBD-II adapter is connected. Connect your Vgate adapter before selecting a vehicle.');
  }
  return activeDriver;
}

export function getConnectedAdapterName(): string | null {
  return adapterName;
}

export async function readConnectedVehicleVin(): Promise<string> {
  vehicleVin = null;
  const driver = getConnectedObdDriver();
  const response = await driver.sendCommand('0902');
  const vin = decodeVinResponse(response);
  if (!vin) {
    throw new Error('This vehicle did not return a valid VIN through OBD-II. Some older vehicles do not support VIN PID 09 02.');
  }
  if (activeDriver !== driver || !driver.isConnected) throw new Error('The adapter disconnected.');
  vehicleVin = vin;
  return vin;
}

export function getConnectedVehicleVin(): string | null {
  return vehicleVin;
}

export async function disconnectObdAdapter(): Promise<void> {
  sessionGeneration++;
  const driver = activeDriver;
  activeDriver = null;
  adapterName = null;
  vehicleVin = null;
  await driver?.disconnect();
}
