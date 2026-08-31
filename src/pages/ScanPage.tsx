import React, { useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Bluetooth } from 'lucide-react';
import { useVehicleStore } from '@/store/useVehicleStore';
import { useScanStore } from '@/store/useScanStore';
import { Capacitor } from '@capacitor/core';
import { getConnectedVehicleVin } from '@/lib/obd/obdSession';

export const ScanPage: React.FC = () => {
  const { vehicleId: routeVehicleId } = useParams<{ vehicleId?: string }>();
  const [searchParams] = useSearchParams();
  const queryVehicleId = searchParams.get('vehicleId');
  const vehicleId = routeVehicleId || queryVehicleId;

  const navigate = useNavigate();

  const { getVehicleById, loadVehicles, vehicles } = useVehicleStore();

  useEffect(() => {
    if (vehicles.length === 0) {
      loadVehicles();
    }
  }, [vehicles.length, loadVehicles]);

  const vehicle = vehicleId ? getVehicleById(vehicleId) : undefined;

  const { startScan, scanProgress, scanStatus, scanError } = useScanStore();

  useEffect(() => {
    if (vehicle) {
      const ecuVin = Capacitor.isNativePlatform() ? getConnectedVehicleVin() : null;
      void startScan(vehicle.id, ecuVin ?? vehicle.vin, () => {
        navigate(`/scan/${vehicle.id}/results`, { replace: true });
      });
    }
  }, [vehicle, startScan, navigate]);

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-red-400">Vehicle Not Found</h2>
        <p className="text-slate-400 mt-2">Vehicle ID "{vehicleId || ''}" does not exist in your garage.</p>
        <button
          onClick={() => navigate('/garage')}
          className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold"
        >
          Go to Garage
        </button>
      </div>
    );
  }

  const percentInt = Math.round(scanProgress * 100);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-6">
      <div className="w-full max-w-md mx-auto text-center pt-8">
        <h1 className="text-xl font-semibold text-slate-400">Scanning Vehicle</h1>
      </div>

      <div className="w-full max-w-md mx-auto flex flex-col items-center text-center my-auto">
        <div className="relative mb-8">
          <div className="w-28 h-28 rounded-full bg-blue-950/60 border border-blue-500/30 flex items-center justify-center text-blue-400 animate-pulse">
            <Bluetooth className="w-16 h-16 text-blue-500" />
          </div>
        </div>

        <h2 className="text-3xl font-extrabold text-slate-100 tracking-tight">
          {vehicle.brand} {vehicle.model}
        </h2>
        <p className="text-lg text-slate-400 mt-1">{vehicle.year}</p>

        <div className="w-full mt-10">
          <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden shadow-inner">
            <div
              className="bg-blue-500 h-full rounded-full transition-all duration-300 ease-out"
              style={{ width: `${percentInt}%` }}
            />
          </div>
          <div className="flex justify-between items-center mt-3">
            <span className="text-slate-400 text-sm font-medium">{scanStatus}</span>
            <span className="text-blue-400 text-base font-bold">{percentInt}%</span>
          </div>
          {scanError && (
            <p className="mt-5 rounded-xl border border-red-500/30 bg-red-950/40 p-4 text-sm text-red-200">
              {scanError}
            </p>
          )}
        </div>
      </div>

      <div className="pb-6" />
    </div>
  );
};
