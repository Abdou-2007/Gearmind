import React from 'react';
import { FaultCode } from '@/types/scan';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';

interface FaultCodeCardProps {
  fault: FaultCode;
}

export const FaultCodeCard: React.FC<FaultCodeCardProps> = ({ fault }) => {
  const isHighOrCritical = fault.severity === 'high' || fault.severity === 'critical';
  const isMedium = fault.severity === 'medium';

  const cardBgClass = isHighOrCritical
    ? 'bg-red-950/40 border-red-800/60 text-red-200'
    : isMedium
    ? 'bg-orange-950/40 border-orange-800/60 text-orange-200'
    : 'bg-amber-950/40 border-amber-800/60 text-amber-200';

  const iconColorClass = isHighOrCritical
    ? 'text-red-400'
    : isMedium
    ? 'text-orange-400'
    : 'text-amber-400';

  const IconComponent = isHighOrCritical ? AlertTriangle : isMedium ? AlertCircle : Info;

  return (
    <div className={`p-4 rounded-xl border flex items-start gap-4 mb-3 transition-all ${cardBgClass}`}>
      <div className={`p-2 rounded-lg bg-slate-900/60 ${iconColorClass}`}>
        <IconComponent className="w-6 h-6" />
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-lg text-slate-100">{fault.code}</h4>
          <span className="text-xs uppercase px-2 py-0.5 rounded font-semibold tracking-wider bg-slate-900/80 border border-slate-700">
            {fault.severity}
          </span>
        </div>
        <p className="font-semibold text-sm mt-0.5 text-slate-200">{fault.title}</p>
        <p className="text-xs mt-1 text-slate-300">{fault.description}</p>
      </div>
    </div>
  );
};
