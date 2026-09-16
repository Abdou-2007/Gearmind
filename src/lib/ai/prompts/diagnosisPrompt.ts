import type { FaultCode, ScanResult } from "@/types/scan";

/** Kept as plain strings to match the real AIDiagnosis shape exactly (difficulty as a
 * star-rating style string, estimatedCost as a formatted range string) -- not a
 * restructured numeric shape. */
export const DIAGNOSIS_JSON_SHAPE = `{
  "meaning": string,
  "possibleCauses": string,
  "recommendedRepair": string,
  "difficulty": string,       // e.g. "***-- Easy" style star rating, match existing fallback style
  "estimatedCost": string,    // e.g. "$20 - $180"
  "canIDrive": string
}`;

const SYSTEM_INSTRUCTION = `You are an automotive diagnostic assistant embedded in GearMind, a vehicle diagnostics app. Given real OBD-II scan data, respond with ONLY a single JSON object matching this exact shape, no markdown fences, no extra commentary:
${DIAGNOSIS_JSON_SHAPE}`;

export function buildDiagnosisPrompt(scanResult: ScanResult, primaryFault: FaultCode | null): string {
  const pendingCodes = scanResult.pendingFaultCodes.map((f) => `${f.code} (${f.severity})`).join(", ") || "none";
  const permanentCodes = scanResult.permanentFaultCodes.map((f) => `${f.code} (${f.severity})`).join(", ") || "none";
  const faultSection = primaryFault
    ? `Primary fault code: ${primaryFault.code} - ${primaryFault.title}\nDescription: ${primaryFault.description}\nSeverity: ${primaryFault.severity}`
    : "No stored fault codes were detected. Do not call the vehicle healthy if data is incomplete.";

  const allCodes = scanResult.faultCodes.length
    ? scanResult.faultCodes.map((f) => f.code).join(", ")
    : "none";

  return `${faultSection}

Stored codes this scan: ${allCodes}
Pending codes this scan: ${pendingCodes}
Permanent codes this scan: ${permanentCodes}
Readiness MIL: ${scanResult.readiness.milOn ? "ON" : "OFF"}; stored DTC count: ${scanResult.readiness.storedDtcCount}
Overall health score: ${scanResult.overallHealthScore}/100
Engine health: ${scanResult.engineHealth}/100
Battery health: ${scanResult.batteryHealth}/100
ECU health: ${scanResult.ecuHealth}/100
Fuel system health: ${scanResult.fuelSystemHealth}/100
Transmission health: ${scanResult.transmissionHealth}/100
RPM: ${scanResult.rpm}, Coolant temp: ${scanResult.coolantTemp} C, Battery voltage: ${scanResult.batteryVoltage}V
Engine load: ${scanResult.engineLoad}%, Throttle position: ${scanResult.throttlePosition}%

Respond with the JSON object described in your instructions, based on this real scan data.`;
}

export { SYSTEM_INSTRUCTION };
