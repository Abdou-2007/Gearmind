/**
 * BLE Service/Characteristic UUIDs for the ELM327 bridge inside the
 * Vgate iCar Pro Bluetooth 4.0 (model CV235 / 2A45F-CV235).
 *
 * STATUS: NOT SET. A web search for this exact model (BLE 4.0, not
 * the newer 2S / CV306 revision) turned up no reliable public UUID
 * report. A UUID set exists for the 2S revision, but that is a
 * different hardware revision (different chip family per its
 * manufacturer's model numbering) and should NOT be assumed to apply
 * here.
 *
 * These three values MUST be filled in from a real discovery run
 * against the actual adapter before bleDriver.ts can work:
 *   - chrome://bluetooth-internals/#devices (scan -> connect -> inspect), or
 *   - obd-ble-discovery.html
 *
 * Note from the CV235 manual: the Android pairing PIN is hardcoded to
 * 1234. Likely irrelevant for Web Bluetooth's GATT-based connect flow,
 * but worth trying if connect() throws a pairing-related error instead
 * of a normal GATT error.
 */
export const OBD_BLE_CONFIG = {
  serviceUuid: '', // TODO: fill in from real discovery
  writeCharacteristicUuid: '', // TODO: fill in from real discovery
  notifyCharacteristicUuid: '', // TODO: fill in from real discovery
};

/** ELM327 sends this character after every response to signal it is done. */
export const ELM327_PROMPT_CHAR = '>';

/** Standard ELM327 init sequence for a fresh connection. */
export const ELM327_INIT_COMMANDS = [
  'ATZ', // reset
  'ATE0', // echo off
  'ATL0', // linefeeds off
  'ATH0', // parsers consume payloads without ECU address headers
  'ATS1', // stable byte separators
  'ATCAF1', // ELM327 assembles CAN frames
  'ATSP0', // auto-detect protocol
];