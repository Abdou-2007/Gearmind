import { Capacitor } from '@capacitor/core';
import { Activity, Download, Pause, Play, Radio, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { getConnectedObdDriver } from '@/lib/obd/obdSession';
import { readLiveDataSample, type LiveDataSample } from '@/lib/obd/liveData';
import { readPidProfile } from '@/lib/obd/pidProfiles';
import { customPidToDefinition } from '@/lib/obd/customPid';
import { useCustomPidStore } from '@/store/useCustomPidStore';
import { calculateTripStatistics, measureAcceleration } from '@/lib/obd/tripStats';

const MAX_RECORDED_SAMPLES = 1_000;

export default function LiveDataPage() {
  const { vehicleId } = useParams<{ vehicleId: string }>();
  const navigate = useNavigate();
  const [isStreaming, setIsStreaming] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [sample, setSample] = useState<LiveDataSample | null>(null);
  const [samples, setSamples] = useState<LiveDataSample[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [customReadings, setCustomReadings] = useState<Array<{ id: string; name: string; unit: string; value: number | null; supported: boolean }>>([]);
  const customPids = useCustomPidStore((state) => state.definitions);
  const customPidsRef = useRef(customPids);
  const isReading = useRef(false);
  const recordingRef = useRef(false);

  useEffect(() => {
    if (!isStreaming) return;
    const timer = window.setInterval(() => void poll(), 1_000);
    void poll();
    return () => window.clearInterval(timer);
  }, [isStreaming]);

  useEffect(() => {
    recordingRef.current = isRecording;
  }, [isRecording]);

  useEffect(() => {
    customPidsRef.current = customPids;
  }, [customPids]);

  async function poll(): Promise<void> {
    if (isReading.current) return;
    isReading.current = true;
    try {
      if (!Capacitor.isNativePlatform()) throw new Error('Live data requires the Android app and a connected adapter.');
      const next = await readLiveDataSample(getConnectedObdDriver());
      const custom = customPidsRef.current.length
        ? await readPidProfile(getConnectedObdDriver(), customPidsRef.current.map(customPidToDefinition))
        : [];
      setSample(next);
      setCustomReadings(custom.map((reading, index) => ({ ...reading, id: customPidsRef.current[index]?.id ?? reading.pid })));
      if (recordingRef.current) setSamples((current) => [...current.slice(-(MAX_RECORDED_SAMPLES - 1)), next]);
      setError(null);
    } catch (pollError) {
      setError(pollError instanceof Error ? pollError.message : 'Live data connection was lost.');
      setIsStreaming(false);
    } finally {
      isReading.current = false;
    }
  }

  function exportCsv(): void {
    if (samples.length === 0) return;
    const rows = ['recorded_at,rpm,speed_kmh,coolant_c,throttle_percent,engine_load_percent,intake_air_c', ...samples.map((item) => [item.recordedAt, item.rpm, item.speed, item.coolantTemp, item.throttlePosition, item.engineLoad, item.intakeAirTemp].join(','))];
    const url = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `gearmind-live-data-${vehicleId ?? 'vehicle'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto min-h-screen max-w-2xl bg-slate-950 p-6 text-slate-100">
      <button onClick={() => navigate(-1)} className="text-sm font-semibold text-slate-300">← Back</button>
      <div className="mt-5 flex items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold">Live data</h1><p className="mt-1 text-sm text-slate-400">Reads the connected ECU once per second.</p></div>
        <Radio className={`h-7 w-7 ${isStreaming ? 'animate-pulse text-green-400' : 'text-slate-600'}`} />
      </div>

      {error && <p className="mt-5 rounded-xl border border-red-500/30 bg-red-950/40 p-4 text-sm text-red-100">{error}</p>}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Metric label="RPM" value={sample?.rpm} unit="rpm" icon={<Activity className="h-5 w-5" />} />
        <Metric label="Speed" value={sample?.speed} unit="km/h" />
        <Metric label="Coolant" value={sample?.coolantTemp} unit="°C" />
        <Metric label="Throttle" value={sample?.throttlePosition} unit="%" />
        <Metric label="Engine load" value={sample?.engineLoad} unit="%" />
        <Metric label="Intake air" value={sample?.intakeAirTemp} unit="°C" />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button onClick={() => setIsStreaming((value) => !value)} className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-bold text-white">
          {isStreaming ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}{isStreaming ? 'Stop live data' : 'Start live data'}
        </button>
        <button onClick={() => setIsRecording((value) => !value)} disabled={!isStreaming} className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 py-3.5 font-bold disabled:opacity-50">
          <RotateCcw className="h-5 w-5" />{isRecording ? 'Stop recording' : 'Record data'}
        </button>
      </div>
      <button onClick={exportCsv} disabled={samples.length === 0} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 py-3.5 font-bold disabled:opacity-50">
        <Download className="h-5 w-5" /> Export {samples.length} samples as CSV
      </button>
      <button onClick={() => navigate('/tools/custom-pids')} className="mt-3 w-full rounded-xl border border-slate-700 py-3.5 font-bold text-slate-200">Manage custom sensors</button>
      {customReadings.length > 0 && <section className="mt-6"><h2 className="mb-3 text-lg font-bold">Custom sensors</h2><div className="grid grid-cols-2 gap-3">{customReadings.map((reading) => <div key={reading.id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"><p className="text-sm text-slate-400">{reading.name}</p><p className="mt-2 text-2xl font-bold">{reading.supported ? reading.value : '—'} <span className="text-sm font-medium text-slate-400">{reading.unit}</span></p></div>)}</div></section>}
      {samples.length > 0 && <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-4"><h2 className="font-bold">Trip statistics</h2><div className="mt-3 grid grid-cols-2 gap-3 text-sm"><p>Distance: {calculateTripStatistics(samples).distanceKm.toFixed(2)} km</p><p>Max speed: {calculateTripStatistics(samples).maximumSpeedKmh} km/h</p><p>Average: {calculateTripStatistics(samples).averageSpeedKmh.toFixed(1)} km/h</p><p>0–100: {measureAcceleration(samples, 100)?.toFixed(1) ?? '—'} s</p></div></section>}
    </div>
  );
}

interface MetricProps { label: string; value: number | undefined; unit: string; icon?: ReactNode; }
function Metric({ label, value, unit, icon }: MetricProps) {
  return <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"><div className="flex items-center gap-2 text-sm text-slate-400">{icon}{label}</div><p className="mt-2 text-3xl font-bold">{value ?? '—'} <span className="text-sm font-medium text-slate-400">{unit}</span></p></div>;
}
