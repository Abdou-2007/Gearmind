import type { FaultCode, FaultSeverity } from '@/types/scan';

interface DtcDefinition {
  title: string;
  description: string;
  severity: FaultSeverity;
}

/**
 * Generic OBD-II catalogue for common powertrain codes. Manufacturer-specific
 * codes still remain explicitly marked as unknown instead of inventing advice.
 * Extend this table as verified vehicle/manufacturer data is added.
 */
const DTC_CATALOG: Record<string, DtcDefinition> = {
  P0010: { title: 'Camshaft Position Actuator Circuit (Bank 1)', description: 'The ECU detected a fault in the intake camshaft actuator circuit on bank 1.', severity: 'medium' },
  P0011: { title: 'Camshaft Timing Over-Advanced (Bank 1)', description: 'Camshaft timing is more advanced than commanded on bank 1.', severity: 'medium' },
  P0100: { title: 'Mass Air Flow Circuit', description: 'The mass air flow sensor circuit is reporting an electrical fault.', severity: 'medium' },
  P0101: { title: 'Mass Air Flow Range/Performance', description: 'The measured air flow is outside the expected operating range.', severity: 'medium' },
  P0115: { title: 'Engine Coolant Temperature Circuit', description: 'The engine coolant temperature sensor circuit has a fault.', severity: 'medium' },
  P0128: { title: 'Coolant Temperature Below Thermostat Regulating Temperature', description: 'The engine is taking too long to reach normal operating temperature.', severity: 'low' },
  P0130: { title: 'Oxygen Sensor Circuit (Bank 1 Sensor 1)', description: 'The upstream oxygen sensor circuit on bank 1 has a fault.', severity: 'medium' },
  P0171: { title: 'System Too Lean (Bank 1)', description: 'The ECU has reached its fuel-correction limit while compensating for a lean mixture.', severity: 'medium' },
  P0172: { title: 'System Too Rich (Bank 1)', description: 'The ECU has reached its fuel-correction limit while compensating for a rich mixture.', severity: 'medium' },
  P0201: { title: 'Injector Circuit/Open (Cylinder 1)', description: 'The injector control circuit for cylinder 1 has an electrical fault.', severity: 'high' },
  P0300: { title: 'Random/Multiple Cylinder Misfire Detected', description: 'The ECU detected misfires on more than one cylinder.', severity: 'high' },
  P0301: { title: 'Cylinder 1 Misfire Detected', description: 'The ECU detected repeated combustion misfires in cylinder 1.', severity: 'high' },
  P0302: { title: 'Cylinder 2 Misfire Detected', description: 'The ECU detected repeated combustion misfires in cylinder 2.', severity: 'high' },
  P0303: { title: 'Cylinder 3 Misfire Detected', description: 'The ECU detected repeated combustion misfires in cylinder 3.', severity: 'high' },
  P0304: { title: 'Cylinder 4 Misfire Detected', description: 'The ECU detected repeated combustion misfires in cylinder 4.', severity: 'high' },
  P0325: { title: 'Knock Sensor Circuit (Bank 1)', description: 'The knock sensor circuit on bank 1 is reporting a fault.', severity: 'medium' },
  P0401: { title: 'Exhaust Gas Recirculation Flow Insufficient', description: 'The ECU detected less EGR flow than expected.', severity: 'medium' },
  P0420: { title: 'Catalyst System Efficiency Below Threshold (Bank 1)', description: 'The catalyst monitor reports reduced conversion efficiency on bank 1.', severity: 'medium' },
  P0430: { title: 'Catalyst System Efficiency Below Threshold (Bank 2)', description: 'The catalyst monitor reports reduced conversion efficiency on bank 2.', severity: 'medium' },
  P0440: { title: 'Evaporative Emission Control System', description: 'The ECU detected a general fault in the evaporative-emissions system.', severity: 'low' },
  P0442: { title: 'Evaporative Emission System Leak Detected (Small Leak)', description: 'The EVAP monitor detected a small fuel-vapor leak.', severity: 'low' },
  P0455: { title: 'Evaporative Emission System Leak Detected (Large Leak)', description: 'The EVAP monitor detected a large fuel-vapor leak.', severity: 'low' },
  P0500: { title: 'Vehicle Speed Sensor', description: 'The vehicle-speed signal is missing or implausible.', severity: 'medium' },
  P0562: { title: 'System Voltage Low', description: 'The ECU detected battery or charging-system voltage below its operating threshold.', severity: 'medium' },
  P0700: { title: 'Transmission Control System Malfunction', description: 'The transmission controller requested that the engine ECU turn on the malfunction indicator.', severity: 'high' },
  P0715: { title: 'Turbine/Input Speed Sensor Circuit', description: 'The transmission input-speed sensor circuit has a fault.', severity: 'high' },
  P0741: { title: 'Torque Converter Clutch Performance/Stuck Off', description: 'The torque converter clutch is not operating as commanded.', severity: 'medium' },
  P1101: { title: 'Intake Air Flow System Performance', description: 'The intake-air system is outside expected performance limits.', severity: 'medium' },
  P2195: { title: 'Oxygen Sensor Signal Biased/Stuck Lean (Bank 1 Sensor 1)', description: 'The upstream oxygen-sensor signal remains lean longer than expected.', severity: 'medium' },
};

export function lookupFaultCode(code: string): FaultCode {
  const normalized = code.trim().toUpperCase();
  const definition = DTC_CATALOG[normalized];
  if (definition) return { code: normalized, ...definition };

  return {
    code: normalized,
    title: 'Manufacturer-specific or uncatalogued fault',
    description: 'This code was read directly from the vehicle ECU. Its definition depends on the vehicle manufacturer and model.',
    severity: 'medium',
  };
}

export function getDtcCatalog(): Readonly<Record<string, DtcDefinition>> {
  return DTC_CATALOG;
}
