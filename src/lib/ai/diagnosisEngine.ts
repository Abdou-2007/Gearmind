import { AIDiagnosis } from '@/types/diagnosis';
import { ScanResult } from '@/types/scan';
import { getFallbackDiagnosis } from './fallbackDiagnosis';
import { callGemini } from './providers/gemini';

export async function runDiagnosis(scanResult: ScanResult): Promise<AIDiagnosis> {
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!geminiKey) {
    // Return offline fallback when no API key is present
    return getFallbackDiagnosis(scanResult);
  }

  try {
    const primaryFault = scanResult.faultCodes.length > 0 ? scanResult.faultCodes[0] : null;
    const raw = await callGemini(scanResult, primaryFault);
    return { ...raw, isOfflineFallback: false };
  } catch (error) {
    console.warn('AI Diagnosis call failed or unconfigured, using fallback:', error);
    return getFallbackDiagnosis(scanResult);
  }
}
