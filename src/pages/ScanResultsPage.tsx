import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { CheckCircle2, Bot, RotateCcw, ShieldCheck, Gauge, Cpu, Battery, Thermometer, AlertTriangle, Trash2, Activity } from 'lucide-react';
import { useVehicleStore } from '@/store/useVehicleStore';
import { useScanStore } from '@/store/useScanStore';
import { HealthGauge } from '@/components/HealthGauge';
import { SystemHealthRow } from '@/components/SystemHealthRow';
import { FaultCodeCard } from '@/components/FaultCodeCard';
import { clearGenericTroubleCodes } from '@/lib/obd/elm327Service';
import { getConnectedObdDriver } from '@/lib/obd/obdSession';

export const ScanResultsPage: React.FC = () => {
  const { vehicleId } = useParams<{ vehicleId: string }>();
  const navigate = useNavigate();

  const getVehicleById = useVehicleStore((s) => s.getVehicleById);
  const vehicle = vehicleId ? getVehicleById(vehicleId) : undefined;
  const currentScan = useScanStore((s) => s.currentScan);
  const scanVehicleId = useScanStore(s => s.currentVehicleId);
  const [clearStatus, setClearStatus] = useState<string | null>(null);

  if (!vehicle || !currentScan || scanVehicleId !== vehicleId) {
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

  async function handleClearCodes(): Promise<void> {
    const approved = window.confirm(
      'Clear generic engine/emissions fault codes? This does not repair the fault, resets emissions-readiness monitors, and the warning light can return. Continue?'
    );
    if (!approved) return;

    setClearStatus(null);
    try {
      await clearGenericTroubleCodes(getConnectedObdDriver());
      setClearStatus('Codes cleared. Run a new scan to verify the ECU response and readiness monitors.');
    } catch {
      setClearStatus('The ECU did not confirm clearing codes. Keep the ignition on and reconnect the adapter, then try again.');
    }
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
              <p className="text-slate-100 font-semibold text-sm mt-0.5">{currentScan.vin}</p>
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
              <p className="text-xs text-slate-400 font-medium">ECU calibration ID</p>
              <p className="text-slate-100 font-semibold text-sm mt-0.5">{currentScan.calibrationId ?? 'Not reported by this ECU'}</p>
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

      <div className="mb-8">
        <h3 className="text-xl font-bold mb-4 text-slate-100">OBD-II Diagnostics</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">Check-engine light</p>
            <p className={`mt-1 font-bold ${currentScan.readiness.milOn ? 'text-amber-300' : 'text-emerald-300'}`}>
              {currentScan.readiness.milOn ? 'ON' : 'OFF'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">Supported live PIDs</p>
            <p className="mt-1 font-bold text-slate-100">{currentScan.supportedPids.length}</p>
          </div>
          <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-xs text-slate-400">Readiness monitor bytes</p>
            <p className="mt-1 font-mono text-sm text-slate-100">{currentScan.readiness.rawMonitorBytes || 'Not reported by this ECU'}</p>
          </div>
          {currentScan.readiness.monitors.length > 0 && (
            <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-900 p-4">
              <p className="text-xs text-slate-400">Readiness monitors</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
                {currentScan.readiness.monitors.map((monitor) => (
                  <div key={monitor.name} className="rounded-lg border border-slate-800 p-2">
                    <p className="text-slate-200">{monitor.name}</p>
                    <p className={monitor.complete ? 'text-emerald-300' : 'text-amber-300'}>{monitor.supported ? (monitor.complete ? 'Complete' : 'Not complete') : 'Not supported'}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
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
              <p className="text-xs text-emerald-300/80 mt-0.5">No stored generic powertrain codes were reported by the ECU.</p>
            </div>
          </div>
        ) : (
          currentScan.faultCodes.map((fault) => (
            <FaultCodeCard key={fault.code} fault={fault} />
          ))
        )}
      </div>

      {(currentScan.pendingFaultCodes.length > 0 || currentScan.permanentFaultCodes.length > 0 || currentScan.freezeFrameCode) && (
        <div className="mb-8 space-y-4">
          {currentScan.pendingFaultCodes.length > 0 && (
            <div>
              <h3 className="text-xl font-bold mb-3 text-slate-100">Pending Codes</h3>
              {currentScan.pendingFaultCodes.map((fault) => <FaultCodeCard key={`pending-${fault.code}`} fault={fault} />)}
            </div>
          )}
          {currentScan.permanentFaultCodes.length > 0 && (
            <div>
              <h3 className="text-xl font-bold mb-3 text-slate-100">Permanent Codes</h3>
              {currentScan.permanentFaultCodes.map((fault) => <FaultCodeCard key={`permanent-${fault.code}`} fault={fault} />)}
            </div>
          )}
          {currentScan.freezeFrameCode && (
            <div>
              <h3 className="text-xl font-bold mb-3 text-slate-100">Freeze-frame trigger</h3>
              <FaultCodeCard fault={currentScan.freezeFrameCode} />
            </div>
          )}
        </div>
      )}

      {currentScan.freezeFrame.some((reading) => reading.supported) && (
        <div className="mb-8">
          <h3 className="mb-3 text-xl font-bold text-slate-100">Freeze-frame snapshot</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {currentScan.freezeFrame.filter((reading) => reading.supported).map((reading) => (
              <div key={reading.pid} className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                <p className="text-xs text-slate-400">{reading.name}</p>
                <p className="mt-1 font-bold">{reading.value} <span className="text-xs text-slate-400">{reading.unit}</span></p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-3 pt-2">
        <button
          onClick={() => navigate(`/scan/${vehicle.id}/live-data`)}
          className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-2.5 transition-colors shadow-md text-base"
        >
          <Activity className="w-5 h-5" /> LIVE DATA & RECORDING
        </button>
        <button
          onClick={() => navigate('/tools/terminal')}
          className="w-full rounded-xl border border-slate-700 bg-slate-900 py-3.5 font-bold text-slate-200"
        >
          READ-ONLY OBD COMMAND TERMINAL
        </button>
        <button
          onClick={() => navigate(`/scan/${vehicle.id}/diagnosis`)}
          className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2.5 transition-colors shadow-md text-base"
        >
          <Bot className="w-5 h-5" /> EXPLAIN WITH AI
        </button>

        {Capacitor.isNativePlatform() && (
          <button
            onClick={() => void handleClearCodes()}
            className="w-full py-3.5 bg-red-950/50 hover:bg-red-900/60 text-red-200 rounded-xl font-bold flex items-center justify-center gap-2.5 transition-colors border border-red-800/70 text-base"
          >
            <Trash2 className="w-5 h-5" /> CLEAR GENERIC FAULT CODES
          </button>
        )}
        {clearStatus && (
          <p className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-4 text-sm text-amber-100">
            <AlertTriangle className="mr-2 inline h-4 w-4" />{clearStatus}
          </p>
        )}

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
