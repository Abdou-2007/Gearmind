import React from 'react';

interface HealthGaugeProps {
  score: number;
}

export const HealthGauge: React.FC<HealthGaugeProps> = ({ score }) => {
  let label = 'Poor';
  let strokeColor = '#ef4444'; // Red
  let textColorClass = 'text-red-500';

  if (score >= 90) {
    label = 'Excellent';
    strokeColor = '#22c55e'; // Green
    textColorClass = 'text-emerald-500';
  } else if (score >= 70) {
    label = 'Good';
    strokeColor = '#f97316'; // Orange
    textColorClass = 'text-orange-500';
  } else if (score >= 50) {
    label = 'Fair';
    strokeColor = '#eab308'; // Yellow
    textColorClass = 'text-amber-500';
  }

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center my-6">
      <h2 className="text-xl font-bold mb-4 text-slate-100">Vehicle Health</h2>
      <div className="relative w-44 h-44 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
          {/* Background circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            className="text-slate-800"
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke={strokeColor}
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-extrabold text-slate-50">{score}%</span>
          <span className={`text-base font-bold mt-1 ${textColorClass}`}>{label}</span>
        </div>
      </div>
    </div>
  );
};
