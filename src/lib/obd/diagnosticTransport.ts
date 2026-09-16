export type DiagnosticResponseStatus = 'ok' | 'no-data' | 'error' | 'timeout';

export interface DiagnosticResponse {
  status: DiagnosticResponseStatus;
  command: string;
  raw: string;
  receivedAt: string;
}

/** Common seam for BLE, Wi-Fi, USB, and future native diagnostic transports. */
export interface DiagnosticTransport {
  readonly isConnected: boolean;
  connect(): Promise<string>;
  disconnect(): Promise<void>;
  sendCommand(command: string): Promise<string>;
}
