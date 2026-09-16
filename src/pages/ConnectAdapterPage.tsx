import { Capacitor } from '@capacitor/core';
import { ArrowLeft, Bluetooth, CheckCircle2, LoaderCircle } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import { useObdStore } from '@/store/useObdStore';
import { useVehicleStore } from '@/store/useVehicleStore';
import { FuelType, TransmissionType } from '@/types/enums';

export default function ConnectAdapterPage() {
  const navigate = useNavigate();
  const { status, error, connect, cancel, openSettings } = useObdStore();
  const vehicles = useVehicleStore((state) => state.vehicles);
  const addVehicle = useVehicleStore((state) => state.addVehicle);
  const isConnecting = status === 'loading';
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (useObdStore.getState().status === 'loading') cancel();
    };
  }, [cancel]);

  async function handleConnect(): Promise<void> {
    if (!Capacitor.isNativePlatform()) { navigate('/scan/select-vehicle'); return; }
    if (await connect() && mounted.current) navigate('/scan/select-vehicle');
  }

  async function handleEmulator(): Promise<void> {
    if (vehicles.length === 0) {
      await addVehicle({ firstName: 'Demo', lastName: 'Driver', phone: '', brand: 'Demo', model: 'Simulator', year: 2022, vin: '1D4GP00R55B123456', plateNumber: 'DEMO-001', mileage: 42000, engine: '1.6 Petrol', color: 'Blue', fuelType: FuelType.Petrol, transmission: TransmissionType.Manual });
    }
    navigate('/scan/select-vehicle');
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
          Plug your Vgate iCar 4.0 into the vehicle, turn the ignition on, then select it from the in-app Bluetooth list. Close other OBD apps first.
        </p>

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-left text-sm text-slate-300">
          <p className="flex items-center gap-2 font-semibold text-slate-100"><CheckCircle2 className="h-4 w-4 text-green-400" /> Ignition on</p>
          <p className="mt-2">Android will ask for Nearby devices permission. Choose the Vgate / iCar / V-LINK adapter—not your car’s media Bluetooth.</p>
        </div>

        {error && <p className="mt-5 rounded-xl border border-red-500/30 bg-red-950/40 p-4 text-sm text-red-200">{error}</p>}

        {Capacitor.isNativePlatform() && (
          <button
            type="button"
            onClick={() => void openSettings()}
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
        {!Capacitor.isNativePlatform() && (
          <button
            type="button"
            onClick={() => void handleEmulator()}
            className="mt-3 flex w-full items-center justify-center rounded-xl border border-emerald-700 bg-emerald-950/40 px-5 py-3.5 font-semibold text-emerald-200"
          >
            Run emulator scan
          </button>
        )}
      </div>
    </div>
  );
}
