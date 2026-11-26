import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.healthtech.optipulse',
  appName: 'OptiPulse',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
    cleartext: true
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#007AFF',
      overlaysWebView: false,
      initialViewportFitValueHint: 'cover'
    },
    Keyboard: {
      resize: 'body',
      style: 'DARK',
      resizeOnFullScreen: true
    },
    CapacitorUpdater: {
      appId: 'com.healthtech.optipulse',
      autoUpdate: 'atBackground'
    }
  }
};

export default config;
