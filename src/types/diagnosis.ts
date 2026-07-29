export interface AIDiagnosis {
  meaning: string;
  possibleCauses: string;
  recommendedRepair: string;
  difficulty: string;
  estimatedCost: string;
  canIDrive: string;
  isOfflineFallback?: boolean;
}
