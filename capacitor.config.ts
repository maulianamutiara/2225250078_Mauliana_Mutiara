import type { CapacitorConfig } from '@capacitor/cli';

// Bungkus Android (Capacitor). Isi web diambil dari dist/ hasil `npm run build:android`.
const config: CapacitorConfig = {
  appId: 'id.relasipintar.app',
  appName: 'RelaSI Pintar',
  webDir: 'dist',
  android: {
    // Warna latar saat aplikasi dibuka (krem, sama dengan tema).
    backgroundColor: '#FEF6E4',
  },
};

export default config;
