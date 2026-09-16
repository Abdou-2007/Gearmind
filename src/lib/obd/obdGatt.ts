import type { BleService } from '@capacitor-community/bluetooth-le';

export interface ObdGattEndpoint {
  serviceUuid: string;
  writeCharacteristicUuid: string;
  notifyCharacteristicUuid: string;
  writeWithoutResponse: boolean;
}

/** Use discovered capabilities, never guessed UUIDs or an arbitrary first pair. */
export function findObdEndpoint(services: BleService[]): ObdGattEndpoint | null {
  const candidates: ObdGattEndpoint[] = [];
  for (const service of services) {
    const writes = service.characteristics.filter(c => c.properties.write || c.properties.writeWithoutResponse);
    const notifications = service.characteristics.filter(c => c.properties.notify || c.properties.indicate);
    if (writes.length === 0 || notifications.length === 0) continue;
    if (writes.length !== 1 || notifications.length !== 1) return null;
    candidates.push({ serviceUuid: service.uuid, writeCharacteristicUuid: writes[0].uuid,
      notifyCharacteristicUuid: notifications[0].uuid, writeWithoutResponse: !writes[0].properties.write });
  }
  return candidates.length === 1 ? candidates[0] : null;
}
