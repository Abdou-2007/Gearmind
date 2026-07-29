import { create } from "zustand";
import type { Vehicle, VehicleInput } from "../types/vehicle";
import { vehicleRepository } from "../lib/db/vehicleRepository";

interface VehicleState {
  vehicles: Vehicle[];
  isLoading: boolean;
  error: string | null;

  loadVehicles: () => Promise<void>;
  addVehicle: (input: VehicleInput) => Promise<void>;
  updateVehicle: (vehicle: Vehicle) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;
  getVehicleById: (id: string) => Vehicle | undefined;
}

export const useVehicleStore = create<VehicleState>((set, get) => ({
  vehicles: [],
  isLoading: false,
  error: null,

  loadVehicles: async () => {
    set({ isLoading: true, error: null });
    try {
      const vehicles = await vehicleRepository.list();
      set({ vehicles, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  addVehicle: async (input) => {
    const vehicle = await vehicleRepository.add(input);
    set({ vehicles: [...get().vehicles, vehicle] });
  },

  updateVehicle: async (vehicle) => {
    await vehicleRepository.update(vehicle);
    set({
      vehicles: get().vehicles.map((v) => (v.id === vehicle.id ? vehicle : v)),
    });
  },

  deleteVehicle: async (id) => {
    await vehicleRepository.remove(id);
    set({ vehicles: get().vehicles.filter((v) => v.id !== id) });
  },

  getVehicleById: (id: string) => get().vehicles.find((v) => v.id === id),
}));
