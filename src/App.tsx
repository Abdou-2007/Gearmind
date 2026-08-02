import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import SelectVehiclePage from './pages/SelectVehiclePage';
import SettingsPage from './pages/SettingsPage';
import { GaragePage } from './features/garage/GaragePage';
import { AddVehiclePage } from './features/garage/AddVehiclePage';
import { VehicleDetailsPage } from './features/garage/VehicleDetailsPage';
import { ScanPage } from './pages/ScanPage';
import { ScanResultsPage } from './pages/ScanResultsPage';
import { AIDiagnosisPage } from './pages/AIDiagnosisPage';
import RepairGuidePage from './pages/RepairGuidePage';
import { useThemeSync } from './hooks/useThemeSync';
import VehicleReportsPage from './pages/VehicleReportsPage';

function App() {
  useThemeSync();
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <Routes>
        <Route path="/" element={<DashboardPage />} />

        {/* Garage Feature Routes */}
        <Route path="/garage" element={<GaragePage />} />
        <Route path="/garage/:id/reports" element={<VehicleReportsPage />} />
        <Route path="/garage/add" element={<AddVehiclePage />} />
        <Route path="/garage/:id" element={<VehicleDetailsPage />} />
        <Route path="/garage/:id/edit" element={<AddVehiclePage />} />

        {/* Scan Feature Routes */}
        <Route path="/scan" element={<ScanPage />} />
        <Route path="/scan/:vehicleId" element={<ScanPage />} />
        <Route path="/scan/:vehicleId/results" element={<ScanResultsPage />} />
        <Route path="/scan/:vehicleId/diagnosis" element={<AIDiagnosisPage />} />
        <Route path="/scan/:vehicleId/repair-guide" element={<RepairGuidePage />} />

        {/* Dashboard Routes */}
        <Route path="/scan/select-vehicle" element={<SelectVehiclePage />} />
        <Route path="/settings" element={<SettingsPage />} />

        <Route path="*" element={<Navigate to="/garage" replace />} />
      </Routes>
    </main>
  );
}

export default App;
