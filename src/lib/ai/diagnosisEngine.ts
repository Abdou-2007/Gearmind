import { AIDiagnosis } from '@/types/diagnosis';
import { ScanResult } from '@/types/scan';
import { getFallbackDiagnosis } from './fallbackDiagnosis';

export async function runDiagnosis(scanResult: ScanResult): Promise<AIDiagnosis> {
  const openAiKey = import.meta.env.VITE_OPENAI_API_KEY;
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!openAiKey && !geminiKey) {
    // Return offline fallback when no API key is present
    return getFallbackDiagnosis(scanResult);
  }

  try {
    // Seam for real AI provider calls (OpenAI / Gemini).
    // Currently stubs real API network call and falls back safely if non-functional.
    throw new Error('AI provider client not configured yet');
  } catch (error) {
    console.warn('AI Diagnosis call failed or unconfigured, using fallback:', error);
    return getFallbackDiagnosis(scanResult);
  }
}
