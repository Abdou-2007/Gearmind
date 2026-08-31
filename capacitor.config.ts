import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gearmind.app',
  appName: 'GearMind',
  webDir: 'dist',
  plugins: {
    BluetoothLe: {
      displayStrings: {
        scanning: 'Searching for your OBD-II adapter…',
        cancel: 'Cancel',
        availableDevices: 'Available OBD-II adapters',
        noDeviceFound: 'No adapter found',
      },
    },
  },
};

export default config;
