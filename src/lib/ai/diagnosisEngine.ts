import { AIDiagnosis } from '@/types/diagnosis';
import { ScanResult } from '@/types/scan';
import { getFallbackDiagnosis } from './fallbackDiagnosis';
import { callGemini } from './providers/gemini';

export async function runDiagnosis(scanResult: ScanResult): Promise<AIDiagnosis> {
  const aiProxyUrl = import.meta.env.VITE_AI_PROXY_URL;

  if (!aiProxyUrl) {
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
