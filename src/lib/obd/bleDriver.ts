import { OBD_BLE_CONFIG, ELM327_PROMPT_CHAR, ELM327_INIT_COMMANDS } from './bleConfig';

/**
 * Real BLE driver for ELM327-based OBD-II adapters (targeting the
 * Vgate iCar Pro).
 *
 * STATUS: structural skeleton. The connection/command-queue/response
 * buffering logic below does not depend on which exact UUIDs the
 * adapter uses, so it's safe to write ahead of having the hardware.
 * What's still required before this can talk to a real device:
 *
 *   1. Confirm the real UUIDs in bleConfig.ts (currently marked
 *      unconfirmed) via chrome://bluetooth-internals or
 *      obd-ble-discovery.html.
 *   2. Wire this class into scanEngine.ts as the real (non-simulated)
 *      path, and update useScanStore.ts to await it instead of using
 *      the fake setInterval progress simulation (approved scope
 *      expansion, not yet written pending #1).
 *
 * IMPORTANT: connect() must be called directly from a user gesture
 * (e.g. a button onClick), never from a useEffect or on page load --
 * navigator.bluetooth.requestDevice() throws SecurityError otherwise.
 */

const COMMAND_TIMEOUT_MS = 5000;

interface PendingCommand {
  resolve: (response: string) => void;
  reject: (error: Error) => void;
  timeoutHandle: ReturnType<typeof setTimeout>;
}

export class ObdBleDriver {
  private device: BluetoothDevice | null = null;
  private writeChar: BluetoothRemoteGATTCharacteristic | null = null;
  private notifyChar: BluetoothRemoteGATTCharacteristic | null = null;

  private responseBuffer = '';
  private pending: PendingCommand | null = null;
  private commandQueue: Array<() => Promise<void>> = [];
  private isProcessingQueue = false;

  /** Must be called from a user gesture (click handler). */
  async connect(): Promise<void> {
    if (!navigator.bluetooth) {
      throw new Error('Web Bluetooth is not available in this browser.');
    }

    if (
      !OBD_BLE_CONFIG.serviceUuid ||
      !OBD_BLE_CONFIG.writeCharacteristicUuid ||
      !OBD_BLE_CONFIG.notifyCharacteristicUuid
    ) {
      throw new Error(
        'OBD_BLE_CONFIG UUIDs are not set. Run discovery against the real adapter (chrome://bluetooth-internals or obd-ble-discovery.html) and fill in bleConfig.ts before connecting.'
      );
    }

    this.device = await navigator.bluetooth.requestDevice({
      filters: [{ services: [OBD_BLE_CONFIG.serviceUuid] }],
    });

    if (!this.device.gatt) {
      throw new Error('Selected device does not support GATT.');
    }

    const server = await this.device.gatt.connect();
    const service = await server.getPrimaryService(OBD_BLE_CONFIG.serviceUuid);

    this.writeChar = await service.getCharacteristic(OBD_BLE_CONFIG.writeCharacteristicUuid);
    this.notifyChar = await service.getCharacteristic(OBD_BLE_CONFIG.notifyCharacteristicUuid);

    await this.notifyChar.startNotifications();
    this.notifyChar.addEventListener('characteristicvaluechanged', this.handleNotification);

    await this.runInitSequence();
  }

  disconnect(): void {
    if (this.notifyChar) {
      this.notifyChar.removeEventListener('characteristicvaluechanged', this.handleNotification);
    }
    if (this.device?.gatt?.connected) {
      this.device.gatt.disconnect();
    }
    this.device = null;
    this.writeChar = null;
    this.notifyChar = null;
    this.responseBuffer = '';
  }

  private async runInitSequence(): Promise<void> {
    for (const command of ELM327_INIT_COMMANDS) {
      await this.sendCommand(command);
    }
  }

  /**
   * Sends one AT/PID command and resolves with the raw response text
   * once the '>' prompt terminator is seen. Commands are queued and
   * run strictly one at a time -- BLE GATT operations (and ELM327's
   * own command handling) are not safe to parallelize.
   */
  sendCommand(command: string): Promise<string> {
    return new Promise((resolve, reject) => {
      this.commandQueue.push(() => this.executeCommand(command, resolve, reject));
      this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessingQueue) return;
    this.isProcessingQueue = true;

    while (this.commandQueue.length > 0) {
      const task = this.commandQueue.shift()!;
      await task();
    }

    this.isProcessingQueue = false;
  }

  private async executeCommand(
    command: string,
    resolve: (response: string) => void,
    reject: (error: Error) => void
  ): Promise<void> {
    if (!this.writeChar) {
      reject(new Error('Not connected to adapter.'));
      return;
    }

    this.responseBuffer = '';

    const timeoutHandle = setTimeout(() => {
      this.pending = null;
      reject(new Error(`Command "${command}" timed out after ${COMMAND_TIMEOUT_MS}ms.`));
    }, COMMAND_TIMEOUT_MS);

    this.pending = { resolve, reject, timeoutHandle };

    const encoder = new TextEncoder();
    await this.writeChar.writeValue(encoder.encode(`${command}\r`));

    // resolution happens in handleNotification once '>' is seen
  }

  private handleNotification = (event: Event): void => {
    const characteristic = event.target as BluetoothRemoteGATTCharacteristic;
    const value = characteristic.value;
    if (!value) return;

    const decoder = new TextDecoder();
    const chunk = decoder.decode(value);
    this.responseBuffer += chunk;

    if (this.responseBuffer.includes(ELM327_PROMPT_CHAR)) {
      const raw = this.responseBuffer;
      this.responseBuffer = '';

      if (this.pending) {
        clearTimeout(this.pending.timeoutHandle);
        const { resolve } = this.pending;
        this.pending = null;
        resolve(cleanElm327Response(raw));
      }
    }
  };

  /** Convenience wrapper: sends a Mode 01 PID request, e.g. requestPid('0C') for RPM. */
  async requestPid(pid: string): Promise<string> {
    return this.sendCommand(`01${pid}`);
  }
}

/**
 * Strips ELM327 protocol noise (echoed command if ATE0 didn't take
 * effect yet, the '>' prompt, and stray CR/LF) down to the raw
 * response line(s), e.g. "41 0C 1A F8".
 */
export function cleanElm327Response(raw: string): string {
  return raw
    .replace(ELM327_PROMPT_CHAR, '')
    .split(/[\r\n]+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
}