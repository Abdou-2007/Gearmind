import type { AIDiagnosis } from "@/types/diagnosis";
import type { FaultCode, ScanResult } from "@/types/scan";
import { buildDiagnosisPrompt, SYSTEM_INSTRUCTION } from "../prompts/diagnosisPrompt";

const DEFAULT_MODEL = "gemini-3-flash-preview"; // confirm the exact free-tier model ID in AI Studio; override via VITE_GEMINI_MODEL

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
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error("VITE_GEMINI_API_KEY is not set");

  const model = import.meta.env.VITE_GEMINI_MODEL ?? DEFAULT_MODEL;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents: [{ role: "user", parts: [{ text: buildDiagnosisPrompt(scanResult, primaryFault) }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
    },
  );

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Gemini request failed (${response.status}): ${body.slice(0, 200)}`);
  }

  const data = await response.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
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
