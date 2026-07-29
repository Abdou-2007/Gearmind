import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Bot, RotateCcw, ShieldCheck, Gauge, Cpu, Battery, Thermometer } from 'lucide-react';
import { useVehicleStore } from '@/store/useVehicleStore';
import { useScanStore } from '@/store/useScanStore';
import { HealthGauge } from '@/components/HealthGauge';
import { SystemHealthRow } from '@/components/SystemHealthRow';
import { FaultCodeCard } from '@/components/FaultCodeCard';

export const ScanResultsPage: React.FC = () => {
  const { vehicleId } = useParams<{ vehicleId: string }>();
  const navigate = useNavigate();

  const getVehicleById = useVehicleStore((s) => s.getVehicleById);
  const vehicle = vehicleId ? getVehicleById(vehicleId) : undefined;
  const currentScan = useScanStore((s) => s.currentScan);

  if (!vehicle || !currentScan) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-slate-300">No Scan Data Found</h2>
        <p className="text-slate-400 mt-2">Please perform a scan first to view results.</p>
        <button
          onClick={() => navigate(`/scan/${vehicleId || 'v1'}`)}
          className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold flex items-center gap-2"
        >
          <RotateCcw className="w-5 h-5" /> Start Scan
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 max-w-2xl mx-auto pb-12">
      {/* Top Header */}
      <div className="text-center pt-4 pb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 mb-3">
          <ShieldCheck className="w-10 h-10" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-50 tracking-tight">
          {vehicle.brand} {vehicle.model}
        </h1>
        <p className="text-slate-400 font-medium">{vehicle.year}</p>
      </div>

      {/* Vehicle Health Gauge */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 mb-6 backdrop-blur-sm shadow-lg">
        <HealthGauge score={currentScan.overallHealthScore} />
      </div>

      {/* System Health */}
      <div className="mb-8">
        <h3 className="text-xl font-bold mb-4 text-slate-100">System Health</h3>
        <SystemHealthRow title="Engine" value={currentScan.engineHealth} />
        <SystemHealthRow title="Battery" value={currentScan.batteryHealth} />
        <SystemHealthRow title="ECU" value={currentScan.ecuHealth} />
        <SystemHealthRow title="Fuel System" value={currentScan.fuelSystemHealth} />
        <SystemHealthRow title="Transmission" value={currentScan.transmissionHealth} />
      </div>

      {/* Vehicle Information */}
      <div className="mb-8">
        <h3 className="text-xl font-bold mb-4 text-slate-100">Vehicle Information</h3>
        <div className="space-y-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex items-center gap-4">
            <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0" />
            <div>
              <p className="text-xs text-slate-400 font-medium">VIN</p>
              <p className="text-slate-100 font-semibold text-sm mt-0.5">{vehicle.vin}</p>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex items-center gap-4">
            <Gauge className="w-5 h-5 text-blue-400 shrink-0" />
            <div>
              <p className="text-xs text-slate-400 font-medium">Mileage</p>
              <p className="text-slate-100 font-semibold text-sm mt-0.5">{vehicle.mileage.toLocaleString()} km</p>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex items-center gap-4">
            <Cpu className="w-5 h-5 text-blue-400 shrink-0" />
            <div>
              <p className="text-xs text-slate-400 font-medium">ECU</p>
              <p className="text-slate-100 font-semibold text-sm mt-0.5">Bosch ME17</p>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex items-center gap-4">
            <Battery className="w-5 h-5 text-blue-400 shrink-0" />
            <div>
              <p className="text-xs text-slate-400 font-medium">Battery</p>
              <p className="text-slate-100 font-semibold text-sm mt-0.5">{currentScan.batteryVoltage} V</p>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex items-center gap-4">
            <Thermometer className="w-5 h-5 text-blue-400 shrink-0" />
            <div>
              <p className="text-xs text-slate-400 font-medium">Coolant Temperature</p>
              <p className="text-slate-100 font-semibold text-sm mt-0.5">{currentScan.coolantTemp} °C</p>
            </div>
          </div>
        </div>
      </div>

      {/* Detected Fault Codes */}
      <div className="mb-8">
        <h3 className="text-xl font-bold mb-4 text-slate-100">Detected Fault Codes</h3>
        {currentScan.faultCodes.length === 0 ? (
          <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-xl p-4 flex items-center gap-4 text-emerald-200">
            <CheckCircle2 className="w-7 h-7 text-emerald-400 shrink-0" />
            <div>
              <h4 className="font-bold text-base text-emerald-100">No Fault Codes</h4>
              <p className="text-xs text-emerald-300/80 mt-0.5">No problems detected across all scanned vehicle systems.</p>
            </div>
          </div>
        ) : (
          currentScan.faultCodes.map((fault) => (
            <FaultCodeCard key={fault.code} fault={fault} />
          ))
        )}
      </div>

      {/* Actions */}
      <div className="space-y-3 pt-2">
        <button
          onClick={() => navigate(`/scan/${vehicle.id}/diagnosis`)}
          className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2.5 transition-colors shadow-md text-base"
        >
          <Bot className="w-5 h-5" /> EXPLAIN WITH AI
        </button>

        <button
          onClick={() => navigate(`/scan/${vehicle.id}`)}
          className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-slate-200 rounded-xl font-bold flex items-center justify-center gap-2.5 transition-colors border border-slate-700 text-base"
        >
          <RotateCcw className="w-5 h-5" /> START NEW SCAN
        </button>
      </div>
    </div>
  );
};
