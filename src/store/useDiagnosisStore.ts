import { create } from 'zustand';
import { AIDiagnosis } from '@/types/diagnosis';
import { ScanResult } from '@/types/scan';
import { runDiagnosis } from '@/lib/ai/diagnosisEngine';

interface DiagnosisState {
  diagnosis: AIDiagnosis | null;
  isLoading: boolean;
  error: string | null;
  fetchDiagnosis: (scanResult: ScanResult) => Promise<void>;
  clearDiagnosis: () => void;
}

export const useDiagnosisStore = create<DiagnosisState>((set) => ({
  diagnosis: null,
  isLoading: false,
  error: null,

  fetchDiagnosis: async (scanResult: ScanResult) => {
    set({ isLoading: true, error: null });
    try {
      const diagnosis = await runDiagnosis(scanResult);
      set({ diagnosis, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Diagnosis error',
        isLoading: false,
      });
    }
  },

  clearDiagnosis: () => {
    set({ diagnosis: null, isLoading: false, error: null });
  },
}));
