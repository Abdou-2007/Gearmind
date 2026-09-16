import type { AIDiagnosis } from "@/types/diagnosis";
import type { FaultCode, ScanResult } from "@/types/scan";
import { buildDiagnosisPrompt, SYSTEM_INSTRUCTION } from "../prompts/diagnosisPrompt";

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    meaning: { type: "STRING" },
    possibleCauses: { type: "STRING" },
    recommendedRepair: { type: "STRING" },
    difficulty: { type: "STRING" },
    estimatedCost: { type: "STRING" },
    canIDrive: { type: "STRING" },
  },
  required: [
    "meaning",
    "possibleCauses",
    "recommendedRepair",
    "difficulty",
    "estimatedCost",
    "canIDrive",
  ],
};

/** Returns the raw fields only -- caller (diagnosisEngine.ts) sets isOfflineFallback itself. */
export async function callGemini(
  scanResult: ScanResult,
  primaryFault: FaultCode | null,
): Promise<Omit<AIDiagnosis, "isOfflineFallback">> {
  const proxyUrl = import.meta.env.VITE_AI_PROXY_URL;
  if (!proxyUrl) throw new Error("VITE_AI_PROXY_URL is not set");

  const response = await fetch(proxyUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        provider: "gemini",
        systemInstruction: SYSTEM_INSTRUCTION,
        prompt: buildDiagnosisPrompt(scanResult, primaryFault),
        responseSchema: RESPONSE_SCHEMA,
      }),
    });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Gemini request failed (${response.status}): ${body.slice(0, 200)}`);
  }

  const data = await response.json();
  const text: string | undefined = typeof data?.meaning === 'string'
    ? JSON.stringify(data)
    : data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini response had no content");

  const parsed = JSON.parse(text);

  const isValid =
    typeof parsed?.meaning === "string" &&
    typeof parsed?.possibleCauses === "string" &&
    typeof parsed?.recommendedRepair === "string" &&
    typeof parsed?.difficulty === "string" &&
    typeof parsed?.estimatedCost === "string" &&
    typeof parsed?.canIDrive === "string";

  if (!isValid) throw new Error("Gemini response failed shape validation");

  return parsed as Omit<AIDiagnosis, "isOfflineFallback">;
}
