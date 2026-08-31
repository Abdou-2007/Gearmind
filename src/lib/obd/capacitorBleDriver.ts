import { BleClient, type BleCharacteristic, type BleService } from '@capacitor-community/bluetooth-le';

import { ELM327_INIT_COMMANDS, ELM327_PROMPT_CHAR } from './bleConfig';
import { cleanElm327Response } from './bleDriver';

const COMMAND_TIMEOUT_MS = 7_000;

interface ObdGattEndpoint {
  serviceUuid: string;
  writeCharacteristicUuid: string;
  notifyCharacteristicUuid: string;
  writeWithoutResponse: boolean;
}

/**
 * Android/iOS transport for BLE ELM327 adapters.
 *
 * Vgate does not reliably publish the UART GATT UUIDs for every iCar 4.0
 * revision. Instead of hard-coding an unverified UUID, this driver discovers
 * the connected adapter's writable + notifying characteristic pair once and
 * then uses that pair for the ELM327 session.
 */
export class CapacitorObdBleDriver {
  private deviceId: string | null = null;
  private endpoint: ObdGattEndpoint | null = null;
  private responseBuffer = '';
  private pending: { resolve: (value: string) => void; reject: (error: Error) => void; timeout: ReturnType<typeof setTimeout> } | null = null;
  private queue: Promise<void> = Promise.resolve();

  async connect(): Promise<string> {
    await BleClient.initialize({ androidNeverForLocation: true });

    if (!(await BleClient.isEnabled())) {
      await BleClient.requestEnable();
    }

    // A BLE peripheral that is already connected/bonded stops advertising,
    // so a scan-based picker (requestDevice) won't find it.  Query the OS
    // for devices that are already connected first.
    const alreadyConnected = await BleClient.getConnectedDevices([]);
    let device: { deviceId: string; name?: string };

    if (alreadyConnected.length > 0) {
      const OBD_NAME_PATTERN = /vgate|icar|vlink/i;
      device =
        alreadyConnected.find((d) => OBD_NAME_PATTERN.test(d.name ?? '')) ??
        alreadyConnected[0];
    } else {
      // No already-connected device — fall back to the scan/picker flow.
      // Do not filter by a guessed service UUID: iCar hardware revisions differ.
      device = await BleClient.requestDevice();
    }

    // Fix per plugin README: disconnect first if device was previously connected
    await BleClient.disconnect(device.deviceId).catch(() => undefined);

    let connected = false;
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        await BleClient.connect(device.deviceId, () => this.resetConnection());
        connected = true;
        break;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        // GATT_ERROR 133 is a common transient Android BLE error - retry once after a short delay
        const isGatt133 = /133|GATT_ERROR/.test(lastError.message);
        if (attempt === 0 && isGatt133) {
          await new Promise(resolve => setTimeout(resolve, 600));
          await BleClient.disconnect(device.deviceId).catch(() => undefined);
          continue;
        }
        throw lastError;
      }
    }

    if (!connected && lastError) {
      throw lastError;
    }

    this.deviceId = device.deviceId;
    this.endpoint = findObdEndpoint(await BleClient.getServices(device.deviceId));
    if (!this.endpoint) {
      await this.disconnect();
      throw new Error('This Bluetooth device does not expose a writable OBD-II BLE service. Select your Vgate iCar adapter.');
    }

    await BleClient.startNotifications(
      device.deviceId,
      this.endpoint.serviceUuid,
      this.endpoint.notifyCharacteristicUuid,
      (value) => this.handleNotification(value),
    );

    for (const command of ELM327_INIT_COMMANDS) {
      await this.sendCommand(command);
    }

    return device.name ?? 'Vgate adapter';
  }

  async disconnect(): Promise<void> {
    const deviceId = this.deviceId;
    const endpoint = this.endpoint;
    this.resetConnection();
    if (!deviceId || !endpoint) return;

    await BleClient.stopNotifications(deviceId, endpoint.serviceUuid, endpoint.notifyCharacteristicUuid).catch(() => undefined);
    await BleClient.disconnect(deviceId).catch(() => undefined);
  }

  sendCommand(command: string): Promise<string> {
    const execute = () => this.executeCommand(command);
    const result = this.queue.then(execute, execute);
    this.queue = result.then(() => undefined, () => undefined);
    return result;
  }

  private executeCommand(command: string): Promise<string> {
    const deviceId = this.deviceId;
    const endpoint = this.endpoint;
    if (!deviceId || !endpoint) return Promise.reject(new Error('Not connected to an OBD-II adapter.'));

    return new Promise((resolve, reject) => {
      this.responseBuffer = '';
      const timeout = setTimeout(() => {
        this.pending = null;
        reject(new Error(`The adapter did not answer ${command}. Check that the ignition is on.`));
      }, COMMAND_TIMEOUT_MS);
      this.pending = { resolve, reject, timeout };

      const value = new TextEncoder().encode(`${command}\r`);
      const write = endpoint.writeWithoutResponse ? BleClient.writeWithoutResponse : BleClient.write;
      write(deviceId, endpoint.serviceUuid, endpoint.writeCharacteristicUuid, new DataView(value.buffer)).catch((error: unknown) => {
        clearTimeout(timeout);
        this.pending = null;
        reject(toError(error));
      });
    });
  }

  private handleNotification(value: DataView): void {
    this.responseBuffer += new TextDecoder().decode(value);
    if (!this.responseBuffer.includes(ELM327_PROMPT_CHAR) || !this.pending) return;

    const pending = this.pending;
    this.pending = null;
    clearTimeout(pending.timeout);
    pending.resolve(cleanElm327Response(this.responseBuffer));
    this.responseBuffer = '';
  }

  private resetConnection(): void {
    if (this.pending) {
      clearTimeout(this.pending.timeout);
      this.pending.reject(new Error('The OBD-II adapter disconnected.'));
    }
    this.pending = null;
    this.responseBuffer = '';
    this.deviceId = null;
    this.endpoint = null;
  }
}

function findObdEndpoint(services: BleService[]): ObdGattEndpoint | null {
  for (const service of services) {
    const write = service.characteristics.find((characteristic) => characteristic.properties.write || characteristic.properties.writeWithoutResponse);
    const notify = service.characteristics.find((characteristic) => characteristic.properties.notify || characteristic.properties.indicate);
    if (write && notify) {
      return endpointFromCharacteristics(service, write, notify);
    }
  }
  return null;
}

function endpointFromCharacteristics(service: BleService, write: BleCharacteristic, notify: BleCharacteristic): ObdGattEndpoint {
  return {
    serviceUuid: service.uuid,
    writeCharacteristicUuid: write.uuid,
    notifyCharacteristicUuid: notify.uuid,
    writeWithoutResponse: write.properties.writeWithoutResponse && !write.properties.write,
  };
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}
