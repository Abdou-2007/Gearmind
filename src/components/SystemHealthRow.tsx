import React from 'react';

interface SystemHealthRowProps {
  title: string;
  value: number;
}

export const SystemHealthRow: React.FC<SystemHealthRowProps> = ({ title, value }) => {
  let indicatorBg = 'bg-red-500';
  if (value >= 90) {
    indicatorBg = 'bg-emerald-500';
  } else if (value >= 70) {
    indicatorBg = 'bg-orange-500';
  } else if (value >= 50) {
    indicatorBg = 'bg-amber-500';
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 mb-2.5 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3">
        <span className={`w-3 h-3 rounded-full ${indicatorBg} shadow-sm`} />
        <span className="text-slate-200 font-medium text-base">{title}</span>
      </div>
      <span className="text-slate-100 font-bold text-lg">{value}%</span>
    </div>
  );
};
