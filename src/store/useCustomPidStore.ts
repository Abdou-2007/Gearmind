import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CustomPidDefinition } from '@/types/scan';
import { randomUUID } from '@/lib/utils/uuid';

interface CustomPidState {
  definitions: CustomPidDefinition[];
  add: (definition: Omit<CustomPidDefinition, 'id'>) => void;
  update: (definition: CustomPidDefinition) => void;
  remove: (id: string) => void;
}

export const useCustomPidStore = create<CustomPidState>()(persist((set) => ({
  definitions: [],
  add: (definition) => set((state) => ({ definitions: [...state.definitions, { ...definition, id: randomUUID() }] })),
  update: (definition) => set((state) => ({ definitions: state.definitions.map((item) => item.id === definition.id ? definition : item) })),
  remove: (id) => set((state) => ({ definitions: state.definitions.filter((item) => item.id !== id) })),
}), { name: 'gearmind-custom-pids' }));
