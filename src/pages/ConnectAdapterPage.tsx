import { Capacitor } from '@capacitor/core';
import { BleClient } from '@capacitor-community/bluetooth-le';
import { ArrowLeft, Bluetooth, CheckCircle2, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { connectObdAdapter, readConnectedVehicleVin } from '@/lib/obd/obdSession';

export default function ConnectAdapterPage() {
  const navigate = useNavigate();
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleOpenBluetoothSettings(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    try {
      await BleClient.openBluetoothSettings();
    } catch {
      setError('Could not open Android Bluetooth settings. Turn Bluetooth on in Settings, pair the Vgate adapter, then return here.');
    }
  }

  async function handleConnect(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      navigate('/scan/select-vehicle');
      return;
    }

    setIsConnecting(true);
    setError(null);
    try {
      await connectObdAdapter();
      const vin = await readConnectedVehicleVin();
      navigate(`/scan/select-vehicle?vin=${encodeURIComponent(vin)}`);
    } catch (connectionError) {
      setError(toConnectionMessage(connectionError));
    } finally {
      setIsConnecting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-900 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Return to home
      </button>
      <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center text-center">
        <div className="mx-auto mb-7 flex h-24 w-24 items-center justify-center rounded-full border border-blue-500/30 bg-blue-950/60 text-blue-400">
          <Bluetooth className="h-12 w-12" />
        </div>
        <h1 className="text-3xl font-bold">Connect your adapter</h1>
        <p className="mt-3 text-slate-400">
          Plug your Vgate iCar 4.0 into the vehicle, turn the ignition on, then select it from the Bluetooth list.
        </p>

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-left text-sm text-slate-300">
          <p className="flex items-center gap-2 font-semibold text-slate-100"><CheckCircle2 className="h-4 w-4 text-green-400" /> Ignition on</p>
          <p className="mt-2">Android will ask for Nearby devices permission. Choose the Vgate / iCar / V-LINK adapter—not your car’s media Bluetooth.</p>
        </div>

        {error && <p className="mt-5 rounded-xl border border-red-500/30 bg-red-950/40 p-4 text-sm text-red-200">{error}</p>}

        {Capacitor.isNativePlatform() && (
          <button
            type="button"
            onClick={() => void handleOpenBluetoothSettings()}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3.5 font-semibold text-slate-100"
          >
            <Bluetooth className="h-5 w-5" /> Open phone Bluetooth settings
          </button>
        )}

        <button
          type="button"
          onClick={() => void handleConnect()}
          disabled={isConnecting}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-lg font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isConnecting ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Bluetooth className="h-5 w-5" />}
          {isConnecting ? 'Connecting…' : 'Connect adapter'}
        </button>
      </div>
    </div>
  );
}

function toConnectionMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  // Debug: log raw error and include in UI temporarily
  const rawErrorInfo = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  console.error('[BLE Connect Error]', { error, message: rawErrorInfo });
  if (/cancel/i.test(message)) return `Adapter selection was cancelled. Choose Connect adapter when you are ready. (${rawErrorInfo})`;
  if (/VIN|09 02/i.test(message)) return `The adapter connected, but this vehicle did not provide a VIN over OBD-II. You can still add the vehicle manually if needed. (${rawErrorInfo})`;
  if (/answer|timed out/i.test(message)) return `The adapter connected but did not answer. Turn the ignition fully on, unplug/replug the Vgate, then try again. (${rawErrorInfo})`;
  if (/permission|bluetooth/i.test(message)) return `Allow Nearby devices permission and turn Bluetooth on, then try again. (${rawErrorInfo})`;
  return `Couldn’t connect to this adapter. Confirm it is the BLE Vgate iCar 4.0 and that no other OBD app is connected to it. (${rawErrorInfo})`;
}
