import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Bot,
  BookOpen,
  Search,
  Wrench,
  Gauge,
  DollarSign,
  AlertTriangle,
  ArrowLeft,
  Wand2,
  WifiOff,
  Loader2,
} from 'lucide-react';
import { useScanStore } from '@/store/useScanStore';
import { useDiagnosisStore } from '@/store/useDiagnosisStore';

export const AIDiagnosisPage: React.FC = () => {
  const { vehicleId } = useParams<{ vehicleId: string }>();
  const navigate = useNavigate();

  const currentScan = useScanStore((s) => s.currentVehicleId === vehicleId ? s.currentScan : null);
  const { diagnosis, isLoading, fetchDiagnosis } = useDiagnosisStore();

  useEffect(() => {
    if (currentScan) {
      fetchDiagnosis(currentScan);
    }
  }, [currentScan, fetchDiagnosis]);

  if (!currentScan) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-slate-300">No Active Scan</h2>
        <p className="text-slate-400 mt-2">Please run a vehicle scan before requesting AI diagnosis.</p>
        <button
          onClick={() => navigate(`/scan/${vehicleId || 'v1'}`)}
          className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold"
        >
          Start Scan
        </button>
      </div>
    );
  }

  if (isLoading || !diagnosis) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
        <h3 className="text-xl font-bold text-slate-200">Analyzing scan data...</h3>
        <p className="text-slate-400 text-sm mt-1">Generating detailed diagnostic breakdown</p>
      </div>
    );
  }

  const primaryFault = currentScan.faultCodes.length > 0 ? currentScan.faultCodes[0] : null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 max-w-2xl mx-auto pb-12">
      {/* Offline Fallback Badge */}
      {diagnosis.isOfflineFallback && (
        <div className="mb-4 bg-amber-950/60 border border-amber-800/80 rounded-xl p-3 flex items-center gap-3 text-amber-300">
          <WifiOff className="w-5 h-5 shrink-0 text-amber-400" />
          <span className="text-xs font-semibold tracking-wide">
            Offline / limited result — Diagnostic database fallback
          </span>
        </div>
      )}

      {/* Header */}
      <div className="text-center pt-2 pb-6">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-blue-950/60 border border-blue-500/30 text-blue-400 mb-3">
          <Bot className="w-12 h-12 text-blue-400" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-50 tracking-tight">
          {primaryFault ? `Fault Code ${primaryFault.code}` : 'Vehicle Healthy'}
        </h1>
        <p className="text-slate-400 text-sm mt-1">AI-Powered Diagnostic Summary</p>
      </div>

      {/* Diagnosis Detail Cards */}
      <div className="space-y-3.5 mb-8">
        {/* Meaning */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-start gap-4">
          <div className="p-2.5 rounded-lg bg-blue-950/80 text-blue-400 shrink-0 mt-0.5">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Meaning</p>
            <p className="text-slate-100 font-bold text-base mt-0.5">{diagnosis.meaning}</p>
          </div>
        </div>

        {/* Possible Causes */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-start gap-4">
          <div className="p-2.5 rounded-lg bg-blue-950/80 text-blue-400 shrink-0 mt-0.5">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Possible Causes</p>
            <p className="text-slate-200 font-semibold text-sm mt-0.5 leading-relaxed">
              {diagnosis.possibleCauses}
            </p>
          </div>
        </div>

        {/* Recommended Repair */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-start gap-4">
          <div className="p-2.5 rounded-lg bg-blue-950/80 text-blue-400 shrink-0 mt-0.5">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Recommended Repair</p>
            <p className="text-slate-200 font-semibold text-sm mt-0.5 leading-relaxed">
              {diagnosis.recommendedRepair}
            </p>
          </div>
        </div>

        {/* Repair Difficulty */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-start gap-4">
          <div className="p-2.5 rounded-lg bg-blue-950/80 text-blue-400 shrink-0 mt-0.5">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Repair Difficulty</p>
            <p className="text-slate-100 font-bold text-base mt-0.5">{diagnosis.difficulty}</p>
          </div>
        </div>

        {/* Estimated Cost */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-start gap-4">
          <div className="p-2.5 rounded-lg bg-blue-950/80 text-blue-400 shrink-0 mt-0.5">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Estimated Cost</p>
            <p className="text-slate-100 font-bold text-base mt-0.5">{diagnosis.estimatedCost}</p>
          </div>
        </div>

        {/* Can I Drive? */}
        <div className="bg-orange-950/30 border border-orange-800/60 rounded-xl p-4 flex items-start gap-4">
          <div className="p-2.5 rounded-lg bg-orange-900/60 text-orange-400 shrink-0 mt-0.5">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-orange-300/80 font-semibold uppercase tracking-wider">Can I Drive?</p>
            <p className="text-orange-200 font-semibold text-sm mt-0.5 leading-relaxed">
              {diagnosis.canIDrive}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 pt-2">
        <button
          onClick={() => navigate(`/scan/${vehicleId}/repair-guide`)}
          className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2.5 transition-colors shadow-md text-base"
        >
          <Wand2 className="w-5 h-5" /> OPEN REPAIR GUIDE
        </button>

        <button
          onClick={() => navigate(`/scan/${vehicleId}/results`)}
          className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-slate-200 rounded-xl font-bold flex items-center justify-center gap-2.5 transition-colors border border-slate-700 text-base"
        >
          <ArrowLeft className="w-5 h-5" /> BACK TO RESULTS
        </button>
      </div>
    </div>
  );
};
