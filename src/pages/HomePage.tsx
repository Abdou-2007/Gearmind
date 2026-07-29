import { useNavigate } from 'react-router-dom';
import { useVehicleStore } from '@/store/useVehicleStore';
import { Bluetooth, Car } from 'lucide-react';

function HomePage() {
  const navigate = useNavigate();
  const vehicles = useVehicleStore((s) => s.vehicles);

  return (
    <section className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-12 text-center">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.35em] text-cyan-400">GearMind</p>
      <h1 className="text-4xl font-extrabold sm:text-6xl text-slate-50 tracking-tight">
        Vehicle Diagnostics & AI Assistant
      </h1>
      <p className="mt-4 max-w-xl text-lg text-slate-300">
        Connect to your vehicle's OBD-II adapter, perform real-time health scans, and get AI-powered diagnostic insights.
      </p>

      <div className="mt-10 w-full max-w-md space-y-4">
        <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold text-left">Your Garage</h3>
        {vehicles.map((v) => (
          <div
            key={v.id}
            className="bg-slate-900 border border-slate-800 hover:border-blue-500/50 rounded-2xl p-4 flex items-center justify-between transition-all text-left shadow-md"
          >
            <div className="flex items-center gap-3.5">
              <div className="p-3 bg-blue-950/80 text-blue-400 rounded-xl">
                <Car className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-100 text-lg">{v.brand} {v.model}</h4>
                <p className="text-xs text-slate-400">{v.year} • {v.vin}</p>
              </div>
            </div>
            <button
              onClick={() => navigate(`/scan/${v.id}`)}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white rounded-xl font-bold text-sm flex items-center gap-2 transition-colors"
            >
              <Bluetooth className="w-4 h-4" /> Start Scan
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HomePage;
