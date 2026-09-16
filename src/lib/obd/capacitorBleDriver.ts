import { BleClient } from '@capacitor-community/bluetooth-le';

import { ELM327_INIT_COMMANDS, ELM327_PROMPT_CHAR } from './bleConfig';
import { cleanElm327Response } from './bleDriver';
import { findObdEndpoint, type ObdGattEndpoint } from './obdGatt';
import type { DiagnosticTransport } from './diagnosticTransport';

const COMMAND_TIMEOUT_MS = 20_000;

/**
 * Android/iOS transport for BLE ELM327 adapters.
 *
 * Vgate does not reliably publish the UART GATT UUIDs for every iCar 4.0
 * revision. Instead of hard-coding an unverified UUID, this driver discovers
 * the connected adapter's writable + notifying characteristic pair once and
 * then uses that pair for the ELM327 session.
 */
export class CapacitorObdBleDriver implements DiagnosticTransport {
  private deviceId: string | null = null;
  private endpoint: ObdGattEndpoint | null = null;
  private responseBuffer = '';
  private pending: { resolve: (value: string) => void; reject: (error: Error) => void; timeout: ReturnType<typeof setTimeout> } | null = null;
  private queue: Promise<void> = Promise.resolve();
  private ready = false;
  private disposed = false;
  private generation = 0;

  constructor(private onDisconnect: () => void = () => undefined) {}

  get isConnected(): boolean { return this.ready; }

  async connect(): Promise<string> {
    if (this.disposed) throw new Error('Adapter connection was cancelled.');
    await BleClient.initialize({ androidNeverForLocation: true });

    if (!(await BleClient.isEnabled())) {
      await BleClient.requestEnable();
    }

    // Selection must stay with the user; a connected watch is not an OBD adapter.
    const device = await BleClient.requestDevice();
    if (this.disposed) throw new Error('Adapter connection was cancelled.');

    // Fix per plugin README: disconnect first if device was previously connected
    await BleClient.disconnect(device.deviceId).catch(() => undefined);

    try {
      let connected = false;
      let lastError: Error | null = null;

      for (let attempt = 0; attempt < 2; attempt++) {
        if (this.disposed) throw new Error('Adapter connection was cancelled.');
        this.generation++;
        try {
          this.deviceId = device.deviceId;
          const generation = this.generation;
          await BleClient.connect(device.deviceId, () => {
            if (generation === this.generation) this.resetConnection();
          });
          if (this.disposed) {
            await BleClient.disconnect(device.deviceId).catch(() => undefined);
            throw new Error('Adapter connection was cancelled.');
          }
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

      if (!this.deviceId) throw new Error('The adapter disconnected during connection.');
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
        if (this.disposed) throw new Error('Adapter connection was cancelled.');
        const response = await this.sendCommand(command);
        const valid = command === 'ATZ' ? /ELM327|OBDII|OBD-II|STN/i.test(response) : /(?:^|\n)OK(?:$|\n)/i.test(response);
        if (!valid) throw new Error(`The adapter rejected initialization (${command}). Select a compatible ELM327 BLE adapter.`);
      }

      if (!this.deviceId) throw new Error('The adapter disconnected during initialization.');
      this.ready = true;
      return device.name ?? 'Vgate adapter';
    } catch (error) {
      await this.disconnect();
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    this.disposed = true;
    const deviceId = this.deviceId;
    const endpoint = this.endpoint;
    this.resetConnection();
    if (!deviceId) return;

    if (endpoint) await BleClient.stopNotifications(deviceId, endpoint.serviceUuid, endpoint.notifyCharacteristicUuid).catch(() => undefined);
    await BleClient.disconnect(deviceId).catch(() => undefined);
  }

  sendCommand(command: string): Promise<string> {
    const generation = this.generation;
    const execute = () => generation === this.generation
      ? this.executeCommand(command)
      : Promise.reject(new Error('The adapter disconnected. Reconnect before sending commands.'));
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
        reject(new Error(`The adapter did not answer ${command}. Check the ignition and reconnect.`));
        // Without the prompt a late response could be mistaken for the next command.
        void this.disconnect();
      }, COMMAND_TIMEOUT_MS);
      this.pending = { resolve, reject, timeout };

      const value = new TextEncoder().encode(`${command}\r`);
      const write = (endpoint.writeWithoutResponse ? BleClient.writeWithoutResponse : BleClient.write).bind(BleClient);
      write(deviceId, endpoint.serviceUuid, endpoint.writeCharacteristicUuid, new DataView(value.buffer)).catch((error: unknown) => {
        if (this.pending?.timeout !== timeout) return;
        clearTimeout(timeout);
        this.pending = null;
        reject(toError(error));
        void this.disconnect();
      });
    });
  }

  private handleNotification(value: DataView): void {
    if (!this.pending) return;
    this.responseBuffer += new TextDecoder().decode(value);
    if (this.responseBuffer.length > 65_536) {
      void this.disconnect();
      return;
    }
    if (!this.responseBuffer.includes(ELM327_PROMPT_CHAR) || !this.pending) return;

    const pending = this.pending;
    this.pending = null;
    clearTimeout(pending.timeout);
    pending.resolve(cleanElm327Response(this.responseBuffer.split(ELM327_PROMPT_CHAR)[0]));
    this.responseBuffer = '';
  }

  private resetConnection(): void {
    this.generation++;
    this.ready = false;
    if (this.pending) {
      clearTimeout(this.pending.timeout);
      this.pending.reject(new Error('The OBD-II adapter disconnected.'));
    }
    this.pending = null;
    this.responseBuffer = '';
    this.deviceId = null;
    this.endpoint = null;
    this.onDisconnect();
  }
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}
